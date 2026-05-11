const mongoose = require('mongoose');

const buildError = (field, message) => ({ field, message });
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const appointmentFeedValidation = (req) => {
  const errors = [];

  if (req.query.doctorId && !isValidObjectId(req.query.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  if (req.query.patientId && !isValidObjectId(req.query.patientId)) {
    errors.push(buildError('patientId', 'patientId must be a valid MongoDB ObjectId'));
  }

  if (req.query.departmentId && !isValidObjectId(req.query.departmentId)) {
    errors.push(buildError('departmentId', 'departmentId must be a valid MongoDB ObjectId'));
  }

  if (req.query.dateFrom && Number.isNaN(new Date(req.query.dateFrom).getTime())) {
    errors.push(buildError('dateFrom', 'dateFrom must be a valid date'));
  }

  if (req.query.dateTo && Number.isNaN(new Date(req.query.dateTo).getTime())) {
    errors.push(buildError('dateTo', 'dateTo must be a valid date'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const revenueStatisticsValidation = (req) => {
  const errors = [];

  if (req.query.fromDate && Number.isNaN(new Date(req.query.fromDate).getTime())) {
    errors.push(buildError('fromDate', 'fromDate must be a valid date'));
  }

  if (req.query.toDate && Number.isNaN(new Date(req.query.toDate).getTime())) {
    errors.push(buildError('toDate', 'toDate must be a valid date'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const searchValidation = (req) => {
  const errors = [];

  if (!req.query.q || typeof req.query.q !== 'string' || !req.query.q.trim()) {
    errors.push(buildError('q', 'q is required'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  appointmentFeedValidation,
  revenueStatisticsValidation,
  searchValidation
};
