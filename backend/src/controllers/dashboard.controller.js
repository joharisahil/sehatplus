const { StatusCodes } = require('http-status-codes');

const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/api-response');

const getOverview = async (req, res) => {
  const data = await dashboardService.getOverview(req.tenantId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Dashboard overview fetched successfully',
    data
  });
};

const getTodayAppointments = async (req, res) => {
  const result = await dashboardService.getTodayAppointments(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Today appointments fetched successfully',
    data: result.items,
    meta: result.meta
  });
};

const getUpcomingAppointments = async (req, res) => {
  const result = await dashboardService.getUpcomingAppointments(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Upcoming appointments fetched successfully',
    data: result.items,
    meta: result.meta
  });
};

const getPastAppointments = async (req, res) => {
  const result = await dashboardService.getPastAppointments(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Past appointments fetched successfully',
    data: result.items,
    meta: result.meta
  });
};

const getAppointmentStatistics = async (req, res) => {
  const data = await dashboardService.getAppointmentStatistics(req.tenantId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Appointment statistics fetched successfully',
    data
  });
};

const getRevenueStatistics = async (req, res) => {
  const data = await dashboardService.getRevenueStatistics(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Revenue statistics fetched successfully',
    data
  });
};

const searchPatients = async (req, res) => {
  const patients = await dashboardService.searchPatients(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Patients fetched successfully',
    data: patients
  });
};

const searchDoctors = async (req, res) => {
  const doctors = await dashboardService.searchDoctors(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Doctors fetched successfully',
    data: doctors
  });
};

module.exports = {
  getOverview,
  getTodayAppointments,
  getUpcomingAppointments,
  getPastAppointments,
  getAppointmentStatistics,
  getRevenueStatistics,
  searchPatients,
  searchDoctors
};
