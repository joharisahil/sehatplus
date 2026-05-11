const crypto = require('crypto');
const { StatusCodes } = require('http-status-codes');

const Doctor = require('../models/doctor.model');
const Slot = require('../models/slot.model');
const leaveRepository = require('../repositories/leave.repository');
const slotRepository = require('../repositories/slot.repository');
const ApiError = require('../utils/api-error');
const { endOfDay, startOfDay } = require('../utils/date-time.util');

class SlotService {
  combineDateAndTime(dateValue, timeValue) {
    const [hours, minutes] = timeValue.split(':').map(Number);
    const date = new Date(dateValue);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  async ensureDoctorExists(tenantId, doctorId) {
    const doctor = await Doctor.findOne({
      _id: doctorId,
      tenantId,
      isActive: true
    });

    if (!doctor) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Doctor not found');
    }

    return doctor;
  }

  async ensureNoLeaveConflict(tenantId, doctorId, startTime, endTime) {
    const leaves = await leaveRepository.findActiveByDoctorAndRange(
      tenantId,
      doctorId,
      startTime,
      endTime
    );

    if (leaves.length) {
      throw new ApiError(StatusCodes.CONFLICT, 'Doctor is on leave during the selected slot window');
    }
  }

  buildSlotDocuments(tenantId, payload) {
    const {
      doctorId,
      startDate,
      endDate,
      startTime,
      endTime,
      slotDurationMinutes,
      capacity,
      tokenPrefix,
      recurrenceDays = []
    } = payload;

    const documents = [];
    const recurrenceGroupId = payload.isRecurring ? crypto.randomUUID() : null;

    for (
      let cursor = startOfDay(new Date(startDate));
      cursor <= startOfDay(new Date(endDate));
      cursor.setDate(cursor.getDate() + 1)
    ) {
      const currentDate = new Date(cursor);

      if (payload.isRecurring) {
        const day = currentDate.getDay();
        if (!recurrenceDays.includes(day)) {
          continue;
        }
      }

      let slotStart = this.combineDateAndTime(currentDate, startTime);
      const dayEnd = this.combineDateAndTime(currentDate, endTime);

      while (slotStart < dayEnd) {
        const slotEnd = new Date(slotStart.getTime() + slotDurationMinutes * 60 * 1000);

        if (slotEnd > dayEnd) {
          break;
        }

        documents.push({
          tenantId,
          doctorId,
          startTime: new Date(slotStart),
          endTime: slotEnd,
          capacity,
          bookedCount: 0,
          tokenPrefix: tokenPrefix || 'T',
          tokenStartNumber: 1,
          isRecurring: Boolean(payload.isRecurring),
          recurrenceGroupId,
          meta: {
            slotDurationMinutes
          }
        });

        slotStart = slotEnd;
      }
    }

    return documents;
  }

  async generateSlots(tenantId, payload) {
    await this.ensureDoctorExists(tenantId, payload.doctorId);

    const slotDocuments = this.buildSlotDocuments(tenantId, payload);

    if (!slotDocuments.length) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'No slots generated from the provided configuration');
    }

    for (const slot of slotDocuments) {
      await this.ensureNoLeaveConflict(tenantId, payload.doctorId, slot.startTime, slot.endTime);
    }

    const operations = slotDocuments.map((slot) => ({
      updateOne: {
        filter: {
          tenantId,
          doctorId: slot.doctorId,
          startTime: slot.startTime
        },
        update: {
          $setOnInsert: slot
        },
        upsert: true
      }
    }));

    const result = await Slot.bulkWrite(operations, { ordered: false });

    return {
      generatedCount: slotDocuments.length,
      insertedCount: result.upsertedCount || 0
    };
  }

  async listDoctorSlots(tenantId, doctorId, query) {
    await this.ensureDoctorExists(tenantId, doctorId);

    const startDate = query.startDate ? startOfDay(new Date(query.startDate)) : startOfDay(new Date());
    const endDate = query.endDate ? endOfDay(new Date(query.endDate)) : endOfDay(new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000));

    return slotRepository.findByDoctorAndRange(tenantId, doctorId, startDate, endDate);
  }

  async listDateSlots(tenantId, query) {
    const selectedDate = startOfDay(new Date(query.date));
    const finishDate = endOfDay(selectedDate);
    const filter = {
      tenantId,
      startTime: {
        $gte: selectedDate,
        $lte: finishDate
      }
    };

    if (query.doctorId) {
      filter.doctorId = query.doctorId;
    }

    return Slot.find(filter)
      .populate('doctorId', 'fullName specialization')
      .sort({ startTime: 1 });
  }
}

module.exports = new SlotService();
