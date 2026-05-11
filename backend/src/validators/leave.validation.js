const mongoose = require('mongoose');

const buildError = (field, message) => ({ field, message });
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const createLeaveValidation = (req) => {
  const errors = [];

  if (!req.body.doctorId || !isValidObjectId(req.body.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  if (!req.body.startDate) {
    errors.push(buildError('startDate', 'startDate is required'));
  }

  if (!req.body.endDate) {
    errors.push(buildError('endDate', 'endDate is required'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const leaveListValidation = (req) => {
  const errors = [];

  if (req.query.doctorId && !isValidObjectId(req.query.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const leaveIdValidation = (req) => {
  const errors = [];

  if (!isValidObjectId(req.params.leaveId)) {
    errors.push(buildError('leaveId', 'leaveId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  createLeaveValidation,
  leaveListValidation,
  leaveIdValidation
};
