const { StatusCodes } = require('http-status-codes');
const Slot = require('../models/slot.model');
const {
  APPOINTMENT_STATUSES,
  SLOT_STATUSES
} = require('../constants/enums');
const appointmentRepository = require('../repositories/appointment.repository');
const doctorRepository = require('../repositories/doctor.repository');
const patientRepository = require('../repositories/patient.repository');
const slotRepository = require('../repositories/slot.repository');
const ApiError = require('../utils/api-error');
const appointmentService = require('./appointment.service');
const {
  startOfDay,
  endOfDay
} = require('../utils/date-time.util');

class WhatsAppAppointmentService {
  async findOrCreatePatient(tenantId, phone, fullName) {
    const existing = await patientRepository.findByPhone(tenantId, phone);

    if (existing) {
      return existing;
    }

    return patientRepository.createForTenant(tenantId, {
      phone,
      fullName: fullName || phone
    });
  }

  buildUpcomingDates(days = 7) {
    const dates = [];
    const now = new Date();

    for (let index = 0; index < days; index += 1) {
      const date = new Date(now);
      date.setDate(now.getDate() + index);
      dates.push(startOfDay(date));
    }

    return dates;
  }

  async getAvailableDatesForTenant(tenantId) {
    const upcomingDates = this.buildUpcomingDates(7);
    const startDate = startOfDay(upcomingDates[0]);
    const lastDate = upcomingDates[upcomingDates.length - 1];
    const finishDate = endOfDay(lastDate);

    const slots = await Slot.find({
      tenantId,
      startTime: { $gte: startDate, $lte: finishDate },
      status: { $in: [SLOT_STATUSES.AVAILABLE, SLOT_STATUSES.RESERVED, SLOT_STATUSES.BOOKED] }
    }).sort({ startTime: 1 });

    const uniqueDates = new Map();

    slots.forEach((slot) => {
      const date = startOfDay(slot.startTime).toISOString();
      if (slot.bookedCount < slot.capacity && !uniqueDates.has(date)) {
        uniqueDates.set(date, startOfDay(slot.startTime));
      }
    });

    return Array.from(uniqueDates.values()).slice(0, 7);
  }

  async getDoctorsByDate(tenantId, date) {
    const startDate = startOfDay(date);
    const endDate = endOfDay(date);

    const slots = await Slot.find({
      tenantId,
      startTime: { $gte: startDate, $lte: endDate },
      status: { $in: [SLOT_STATUSES.AVAILABLE, SLOT_STATUSES.RESERVED, SLOT_STATUSES.BOOKED] }
    })
      .select('doctorId capacity bookedCount')
      .lean();

    const doctorIds = [
      ...new Set(
        slots
          .filter((slot) => slot.bookedCount < slot.capacity)
          .map((slot) => slot.doctorId.toString())
      )
    ];

    if (!doctorIds.length) {
      return [];
    }

    return doctorRepository.findActiveByIds(tenantId, doctorIds);
  }

  async getAvailableSlots(tenantId, doctorId, date) {
    const slots = await slotRepository.findAvailableSlotsByDoctorAndRange(
      tenantId,
      doctorId,
      startOfDay(date),
      endOfDay(date)
    );

    return slots.filter((slot) => slot.bookedCount < slot.capacity);
  }

  async bookAppointment(tenantId, patient, doctor, slot) {
    return appointmentService.createAppointment(tenantId, {
      patientId: patient._id,
      doctorId: doctor._id,
      slotId: slot._id,
      status: APPOINTMENT_STATUSES.CONFIRMED,
      source: 'whatsapp'
    });
  }

  async getCancelableAppointments(tenantId, patientId) {
    return appointmentRepository.findUpcomingByPatientPhone(tenantId, patientId, new Date());
  }

  async cancelAppointment(tenantId, appointmentId, patientId) {
    const appointment = await appointmentRepository.findOneByTenant(tenantId, {
      _id: appointmentId,
      patientId,
      status: { $in: [APPOINTMENT_STATUSES.PENDING, APPOINTMENT_STATUSES.CONFIRMED] }
    });

    if (!appointment) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Appointment not found or cannot be cancelled');
    }

    return appointmentService.cancelAppointment(tenantId, appointmentId);
  }
}

module.exports = new WhatsAppAppointmentService();
