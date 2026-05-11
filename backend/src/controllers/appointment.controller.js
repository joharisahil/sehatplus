const { StatusCodes } = require('http-status-codes');

const appointmentService = require('../services/appointment.service');
const { sendSuccess } = require('../utils/api-response');

const createAppointment = async (req, res) => {
  const appointment = await appointmentService.createAppointment(req.tenantId, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.CREATED,
    message: 'Appointment created successfully',
    data: appointment
  });
};

const cancelAppointment = async (req, res) => {
  const appointment = await appointmentService.cancelAppointment(req.tenantId, req.params.appointmentId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Appointment cancelled successfully',
    data: appointment
  });
};

const listUpcomingAppointments = async (req, res) => {
  const result = await appointmentService.listUpcomingAppointments(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Upcoming appointments fetched successfully',
    data: result.items,
    meta: result.meta
  });
};

const listPastAppointments = async (req, res) => {
  const result = await appointmentService.listPastAppointments(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Past appointments fetched successfully',
    data: result.items,
    meta: result.meta
  });
};

module.exports = {
  createAppointment,
  cancelAppointment,
  listUpcomingAppointments,
  listPastAppointments
};
