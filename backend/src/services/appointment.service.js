const mongoose = require('mongoose');
const { StatusCodes } = require('http-status-codes');

const Appointment = require('../models/appointment.model');
const Doctor = require('../models/doctor.model');
const Patient = require('../models/patient.model');
const Slot = require('../models/slot.model');
const {
  APPOINTMENT_STATUSES,
  SLOT_STATUSES
} = require('../constants/enums');
const appointmentRepository = require('../repositories/appointment.repository');
const ApiError = require('../utils/api-error');
const { buildTokenLabel } = require('../utils/token.util');
const { getPagination, buildPaginationMeta } = require('../utils/pagination.util');

class AppointmentService {
  async ensurePatient(tenantId, patientId) {
    const patient = await Patient.findOne({
      _id: patientId,
      tenantId
    });

    if (!patient) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Patient not found');
    }

    return patient;
  }

  async ensureDoctor(tenantId, doctorId) {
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

  async getSlotOrThrow(tenantId, slotId) {
    const slot = await Slot.findOne({
      _id: slotId,
      tenantId
    });

    if (!slot) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Slot not found');
    }

    return slot;
  }

  async createAppointment(tenantId, payload) {
    await this.ensurePatient(tenantId, payload.patientId);
    const doctor = await this.ensureDoctor(tenantId, payload.doctorId);

    const dbSession = await mongoose.startSession();

    try {
      dbSession.startTransaction();

      const slot = await Slot.findOne({
        _id: payload.slotId,
        tenantId,
        doctorId: payload.doctorId,
        status: { $in: [SLOT_STATUSES.AVAILABLE, SLOT_STATUSES.RESERVED, SLOT_STATUSES.BOOKED] }
      }).session(dbSession);

      if (!slot) {
        throw new ApiError(StatusCodes.NOT_FOUND, 'Slot not found for the selected doctor');
      }

      if (slot.bookedCount >= slot.capacity) {
        throw new ApiError(StatusCodes.CONFLICT, 'Slot is already fully booked');
      }

      const existingAppointment = await Appointment.findOne({
        tenantId,
        patientId: payload.patientId,
        slotId: payload.slotId,
        status: { $in: [APPOINTMENT_STATUSES.PENDING, APPOINTMENT_STATUSES.CONFIRMED] }
      }).session(dbSession);

      if (existingAppointment) {
        throw new ApiError(StatusCodes.CONFLICT, 'Patient already has an active appointment for this slot');
      }

      const tokenNumber = slot.tokenStartNumber + slot.bookedCount;
      const tokenLabel = buildTokenLabel(slot.tokenPrefix, tokenNumber);

      slot.bookedCount += 1;
      slot.status = slot.bookedCount >= slot.capacity ? SLOT_STATUSES.BOOKED : SLOT_STATUSES.RESERVED;
      await slot.save({ session: dbSession });

      const [appointment] = await Appointment.create(
        [
          {
            tenantId,
            patientId: payload.patientId,
            doctorId: doctor._id,
            departmentId: doctor.departmentId,
            slotId: slot._id,
            appointmentDate: slot.startTime,
            status: payload.status || APPOINTMENT_STATUSES.CONFIRMED,
            source: payload.source || 'dashboard',
            notes: payload.notes || '',
            tokenNumber,
            tokenLabel,
            consultationFee: doctor.consultationFee || 0
          }
        ],
        { session: dbSession }
      );

      await dbSession.commitTransaction();

      return Appointment.findById(appointment._id)
        .populate('patientId', 'fullName phone')
        .populate('doctorId', 'fullName specialization')
        .populate('slotId', 'startTime endTime capacity bookedCount');
    } catch (error) {
      await dbSession.abortTransaction();
      throw error;
    } finally {
      dbSession.endSession();
    }
  }

  async cancelAppointment(tenantId, appointmentId) {
    const dbSession = await mongoose.startSession();

    try {
      dbSession.startTransaction();

      const appointment = await Appointment.findOne({
        _id: appointmentId,
        tenantId,
        status: { $in: [APPOINTMENT_STATUSES.PENDING, APPOINTMENT_STATUSES.CONFIRMED] }
      }).session(dbSession);

      if (!appointment) {
        throw new ApiError(StatusCodes.NOT_FOUND, 'Appointment not found or already closed');
      }

      appointment.status = APPOINTMENT_STATUSES.CANCELLED;
      appointment.cancelledAt = new Date();
      await appointment.save({ session: dbSession });

      const slot = await Slot.findOne({
        _id: appointment.slotId,
        tenantId
      }).session(dbSession);

      if (slot && slot.bookedCount > 0) {
        slot.bookedCount -= 1;
        slot.status = slot.bookedCount === 0 ? SLOT_STATUSES.AVAILABLE : SLOT_STATUSES.RESERVED;
        await slot.save({ session: dbSession });
      }

      await dbSession.commitTransaction();

      return Appointment.findById(appointment._id)
        .populate('patientId', 'fullName phone')
        .populate('doctorId', 'fullName specialization')
        .populate('slotId', 'startTime endTime');
    } catch (error) {
      await dbSession.abortTransaction();
      throw error;
    } finally {
      dbSession.endSession();
    }
  }

  async listUpcomingAppointments(tenantId, query) {
    const { page, limit, skip } = getPagination(query);
    const filter = {
      appointmentDate: { $gte: new Date() },
      status: { $in: [APPOINTMENT_STATUSES.PENDING, APPOINTMENT_STATUSES.CONFIRMED] }
    };

    if (query.doctorId) {
      filter.doctorId = query.doctorId;
    }

    if (query.patientId) {
      filter.patientId = query.patientId;
    }

    const [items, total] = await Promise.all([
      appointmentRepository.findByStatusAndRange(tenantId, filter, { skip, limit }),
      appointmentRepository.count({ tenantId, ...filter })
    ]);

    return {
      items,
      meta: buildPaginationMeta({ page, limit, total })
    };
  }

  async listPastAppointments(tenantId, query) {
    const { page, limit, skip } = getPagination(query);
    const filter = {
      $or: [
        { appointmentDate: { $lt: new Date() } },
        { status: { $in: [APPOINTMENT_STATUSES.CANCELLED, APPOINTMENT_STATUSES.COMPLETED, APPOINTMENT_STATUSES.NO_SHOW] } }
      ]
    };

    if (query.doctorId) {
      filter.doctorId = query.doctorId;
    }

    if (query.patientId) {
      filter.patientId = query.patientId;
    }

    const [items, total] = await Promise.all([
      appointmentRepository.findByStatusAndRange(tenantId, filter, {
        skip,
        limit,
        sort: { appointmentDate: -1, createdAt: -1 }
      }),
      appointmentRepository.count({ tenantId, ...filter })
    ]);

    return {
      items,
      meta: buildPaginationMeta({ page, limit, total })
    };
  }
}

module.exports = new AppointmentService();
