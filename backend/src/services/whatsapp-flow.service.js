const { StatusCodes } = require('http-status-codes');

const Doctor = require('../models/doctor.model');
const Slot = require('../models/slot.model');
const {
  BOOKING_FLOW_STEPS,
  WHATSAPP_MESSAGE_TYPES
} = require('../constants/enums');
const ApiError = require('../utils/api-error');
const {
  formatDateLabel,
  formatTimeLabel
} = require('../utils/date-time.util');
const {
  extractIncomingMessage,
  isTextGreeting
} = require('../utils/whatsapp.util');
const whatsappAppointmentService = require('./whatsapp-appointment.service');
const whatsappCloudService = require('./whatsapp-cloud.service');
const whatsappSessionService = require('./whatsapp-session.service');

class WhatsAppFlowService {
  async handleIncomingWebhook(tenant, payload) {
    const message = extractIncomingMessage(payload);

    if (!message) {
      return {
        processed: false,
        reason: 'No inbound message in payload'
      };
    }

    const session = await whatsappSessionService.getOrCreateSession(tenant._id, message.from);

    try {
      const patient = await whatsappAppointmentService.findOrCreatePatient(
        tenant._id,
        message.from,
        message.profileName
      );

      const expired = whatsappSessionService.isExpired(session);

      if (expired) {
        await whatsappSessionService.resetSession(session);
        await whatsappCloudService.sendTextMessage(
          tenant,
          message.from,
          'Your previous session timed out. Let us start again.'
        );
      } else {
        await whatsappSessionService.touchSession(session);
      }

      return this.routeMessage({
        tenant,
        session,
        patient,
        message
      });
    } catch (error) {
      if (error instanceof ApiError) {
        await whatsappSessionService.resetSession(session);
        await whatsappCloudService.sendTextMessage(
          tenant,
          message.from,
          `${error.message} Please start again by sending "Hi".`
        );

        return {
          processed: true,
          recovered: true,
          reason: error.message
        };
      }

      throw error;
    }
  }

  async routeMessage(context) {
    const { message, session } = context;
    const normalizedInput = this.normalizeInput(message);

    if (normalizedInput === 'GLOBAL_MENU') {
      return this.sendWelcome(context);
    }

    if (normalizedInput === 'GLOBAL_CANCEL_APPOINTMENT') {
      return this.startCancelAppointment(context);
    }

    if (normalizedInput === 'GLOBAL_BOOK_APPOINTMENT') {
      return this.startBooking(context);
    }

    switch (session.currentStep) {
      case BOOKING_FLOW_STEPS.IDLE:
      case BOOKING_FLOW_STEPS.MAIN_MENU:
        return this.handleMainMenu(context, normalizedInput);
      case BOOKING_FLOW_STEPS.DATE_SELECTION:
        return this.handleDateSelection(context, normalizedInput);
      case BOOKING_FLOW_STEPS.DOCTOR_SELECTION:
        return this.handleDoctorSelection(context, normalizedInput);
      case BOOKING_FLOW_STEPS.SLOT_SELECTION:
        return this.handleSlotSelection(context, normalizedInput);
      case BOOKING_FLOW_STEPS.CONFIRMATION:
        return this.handleConfirmation(context, normalizedInput);
      case BOOKING_FLOW_STEPS.CANCEL_SELECTION:
        return this.handleCancellation(context, normalizedInput);
      default:
        return this.sendWelcome(context);
    }
  }

  normalizeInput(message) {
    const text = (message.text || '').trim().toLowerCase();
    const buttonId = message.buttonReplyId || null;
    const listId = message.listReplyId || null;

    if (buttonId) {
      return buttonId;
    }

    if (listId) {
      return listId;
    }

    if (isTextGreeting(message)) {
      return 'GLOBAL_MENU';
    }

    if (text === 'book appointment' || text === 'book') {
      return 'GLOBAL_BOOK_APPOINTMENT';
    }

    if (text === 'cancel appointment' || text === 'cancel') {
      return 'GLOBAL_CANCEL_APPOINTMENT';
    }

    return text || message.type || WHATSAPP_MESSAGE_TYPES.TEXT;
  }

  async sendWelcome({ tenant, message, session, patient }) {
    await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.MAIN_MENU, {
      patientId: patient._id.toString()
    });

    await whatsappCloudService.sendButtonMessage(
      tenant,
      message.from,
      `Welcome to ${tenant.hospitalName}, ${patient.fullName}. How can we help you today?`,
      [
        { id: 'GLOBAL_BOOK_APPOINTMENT', title: 'Book Appointment' },
        { id: 'GLOBAL_CANCEL_APPOINTMENT', title: 'Cancel Appointment' }
      ]
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.MAIN_MENU
    };
  }

  async handleMainMenu(context, normalizedInput) {
    if (normalizedInput === 'GLOBAL_BOOK_APPOINTMENT') {
      return this.startBooking(context);
    }

    if (normalizedInput === 'GLOBAL_CANCEL_APPOINTMENT') {
      return this.startCancelAppointment(context);
    }

    return this.sendWelcome(context);
  }

  async startBooking({ tenant, message, session }) {
    const dates = await whatsappAppointmentService.getAvailableDatesForTenant(tenant._id);

    if (!dates.length) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'No appointment dates are currently available. Please try again later.'
      );
      await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.MAIN_MENU);
      return {
        processed: true,
        step: BOOKING_FLOW_STEPS.MAIN_MENU
      };
    }

    const sections = [
      {
        title: 'Available dates',
        rows: dates.map((date) => ({
          id: `DATE_${date.toISOString()}`,
          title: formatDateLabel(date, 'en-IN', tenant.timezone),
          description: 'Select this date'
        }))
      }
    ];

    await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.DATE_SELECTION, {
      availableDates: dates.map((date) => date.toISOString()),
      selectedDate: null,
      selectedDoctorId: null,
      selectedSlotId: null
    });

    await whatsappCloudService.sendListMessage(
      tenant,
      message.from,
      'Please choose your preferred appointment date.',
      'Select Date',
      sections
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.DATE_SELECTION
    };
  }

  async handleDateSelection({ tenant, message, session }, normalizedInput) {
    if (!normalizedInput.startsWith('DATE_')) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'Please select a date from the list to continue.'
      );
      return { processed: true, step: BOOKING_FLOW_STEPS.DATE_SELECTION };
    }

    const selectedDate = normalizedInput.replace('DATE_', '');
    const allowedDates = session.payload?.availableDates || [];

    if (!allowedDates.includes(selectedDate)) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Selected appointment date is invalid');
    }

    const doctors = await whatsappAppointmentService.getDoctorsByDate(tenant._id, new Date(selectedDate));

    if (!doctors.length) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'No doctors are available on that date. Please choose another date.'
      );
      return this.startBooking({ tenant, message, session });
    }

    await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.DOCTOR_SELECTION, {
      selectedDate,
      availableDoctorIds: doctors.map((doctor) => doctor._id.toString())
    });

    await whatsappCloudService.sendListMessage(
      tenant,
      message.from,
      'Please choose a doctor.',
      'Select Doctor',
      [
        {
          title: 'Available doctors',
          rows: doctors.slice(0, 10).map((doctor) => ({
            id: `DOCTOR_${doctor._id.toString()}`,
            title: doctor.fullName,
            description: doctor.specialization || 'Doctor'
          }))
        }
      ]
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.DOCTOR_SELECTION
    };
  }

  async handleDoctorSelection({ tenant, message, session }, normalizedInput) {
    if (!normalizedInput.startsWith('DOCTOR_')) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'Please choose a doctor from the list to continue.'
      );
      return { processed: true, step: BOOKING_FLOW_STEPS.DOCTOR_SELECTION };
    }

    const doctorId = normalizedInput.replace('DOCTOR_', '');
    const availableDoctorIds = session.payload?.availableDoctorIds || [];

    if (!availableDoctorIds.includes(doctorId)) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Selected doctor is invalid');
    }

    const doctor = await Doctor.findOne({
      _id: doctorId,
      tenantId: tenant._id,
      isActive: true
    });

    if (!doctor) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Doctor not found');
    }

    const slots = await whatsappAppointmentService.getAvailableSlots(
      tenant._id,
      doctorId,
      new Date(session.payload.selectedDate)
    );

    if (!slots.length) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'No slots are available for that doctor on the selected date. Please choose another doctor or date.'
      );
      return this.startBooking({ tenant, message, session });
    }

    await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.SLOT_SELECTION, {
      selectedDoctorId: doctorId,
      selectedDoctorName: doctor.fullName,
      availableSlotIds: slots.map((slot) => slot._id.toString())
    });

    await whatsappCloudService.sendListMessage(
      tenant,
      message.from,
      `Available slots for ${doctor.fullName}:`,
      'Select Slot',
      [
        {
          title: 'Available time slots',
          rows: slots.slice(0, 10).map((slot) => ({
            id: `SLOT_${slot._id.toString()}`,
            title: formatTimeLabel(slot.startTime, 'en-IN', tenant.timezone),
            description: `${slot.capacity - slot.bookedCount} slot(s) left`
          }))
        }
      ]
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.SLOT_SELECTION
    };
  }

  async handleSlotSelection({ tenant, message, session }, normalizedInput) {
    if (!normalizedInput.startsWith('SLOT_')) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'Please choose a slot from the list to continue.'
      );
      return { processed: true, step: BOOKING_FLOW_STEPS.SLOT_SELECTION };
    }

    const slotId = normalizedInput.replace('SLOT_', '');
    const availableSlotIds = session.payload?.availableSlotIds || [];

    if (!availableSlotIds.includes(slotId)) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Selected slot is invalid');
    }

    const slot = await Slot.findOne({
      _id: slotId,
      tenantId: tenant._id
    });

    if (!slot) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Slot not found');
    }

    await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.CONFIRMATION, {
      selectedSlotId: slotId,
      selectedSlotStartTime: slot.startTime.toISOString()
    });

    await whatsappCloudService.sendButtonMessage(
      tenant,
      message.from,
      `Confirm your appointment with ${session.payload.selectedDoctorName} on ${formatDateLabel(new Date(session.payload.selectedDate), 'en-IN', tenant.timezone)} at ${formatTimeLabel(slot.startTime, 'en-IN', tenant.timezone)}.`,
      [
        { id: 'CONFIRM_APPOINTMENT', title: 'Confirm' },
        { id: 'GLOBAL_MENU', title: 'Back to Menu' }
      ]
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.CONFIRMATION
    };
  }

  async handleConfirmation({ tenant, message, session, patient }, normalizedInput) {
    if (normalizedInput !== 'CONFIRM_APPOINTMENT') {
      return this.sendWelcome({ tenant, message, session, patient });
    }

    const doctor = await Doctor.findOne({
      _id: session.payload.selectedDoctorId,
      tenantId: tenant._id,
      isActive: true
    });
    const slot = await Slot.findOne({
      _id: session.payload.selectedSlotId,
      tenantId: tenant._id
    });

    if (!doctor || !slot) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Selected appointment details are no longer available');
    }

    const appointment = await whatsappAppointmentService.bookAppointment(
      tenant._id,
      patient,
      doctor,
      slot
    );

    await whatsappSessionService.resetSession(session);

    await whatsappCloudService.sendTextMessage(
      tenant,
      message.from,
      `Your appointment is confirmed for ${formatDateLabel(appointment.appointmentDate, 'en-IN', tenant.timezone)} at ${formatTimeLabel(appointment.appointmentDate, 'en-IN', tenant.timezone)} with ${doctor.fullName}.`
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.IDLE,
      appointmentId: appointment._id.toString()
    };
  }

  async startCancelAppointment({ tenant, message, session, patient }) {
    const appointments = await whatsappAppointmentService.getCancelableAppointments(
      tenant._id,
      patient._id
    );

    if (!appointments.length) {
      await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.MAIN_MENU);
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'You do not have any upcoming appointments to cancel.'
      );
      return this.sendWelcome({ tenant, message, session, patient });
    }

    await whatsappSessionService.transitionSession(session, BOOKING_FLOW_STEPS.CANCEL_SELECTION, {
      cancelableAppointmentIds: appointments.map((appointment) => appointment._id.toString())
    });

    await whatsappCloudService.sendListMessage(
      tenant,
      message.from,
      'Select an appointment to cancel.',
      'View Appointments',
      [
        {
          title: 'Upcoming appointments',
          rows: appointments.map((appointment) => ({
            id: `CANCEL_${appointment._id.toString()}`,
            title: `${appointment.doctorId?.fullName || 'Doctor'} - ${formatDateLabel(appointment.appointmentDate, 'en-IN', tenant.timezone)}`,
            description: formatTimeLabel(appointment.appointmentDate, 'en-IN', tenant.timezone)
          }))
        }
      ]
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.CANCEL_SELECTION
    };
  }

  async handleCancellation({ tenant, message, session, patient }, normalizedInput) {
    if (!normalizedInput.startsWith('CANCEL_')) {
      await whatsappCloudService.sendTextMessage(
        tenant,
        message.from,
        'Please select an appointment from the list to cancel it.'
      );
      return { processed: true, step: BOOKING_FLOW_STEPS.CANCEL_SELECTION };
    }

    const appointmentId = normalizedInput.replace('CANCEL_', '');
    const allowedIds = session.payload?.cancelableAppointmentIds || [];

    if (!allowedIds.includes(appointmentId)) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Selected appointment is invalid');
    }

    await whatsappAppointmentService.cancelAppointment(tenant._id, appointmentId, patient._id);
    await whatsappSessionService.resetSession(session);

    await whatsappCloudService.sendTextMessage(
      tenant,
      message.from,
      'Your appointment has been cancelled successfully.'
    );

    return {
      processed: true,
      step: BOOKING_FLOW_STEPS.IDLE
    };
  }
}

module.exports = new WhatsAppFlowService();
