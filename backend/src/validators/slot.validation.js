const mongoose = require('mongoose');

const buildError = (field, message) => ({ field, message });

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const generateSlotsValidation = (req) => {
  const {
    doctorId,
    startDate,
    endDate,
    startTime,
    endTime,
    slotDurationMinutes,
    capacity,
    isRecurring,
    recurrenceDays
  } = req.body;

  const errors = [];

  if (!doctorId || !isValidObjectId(doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  if (!startDate) {
    errors.push(buildError('startDate', 'startDate is required'));
  }

  if (!endDate) {
    errors.push(buildError('endDate', 'endDate is required'));
  }

  if (!startTime) {
    errors.push(buildError('startTime', 'startTime is required in HH:mm format'));
  }

  if (!endTime) {
    errors.push(buildError('endTime', 'endTime is required in HH:mm format'));
  }

  if (!Number.isInteger(slotDurationMinutes) || slotDurationMinutes <= 0) {
    errors.push(buildError('slotDurationMinutes', 'slotDurationMinutes must be a positive integer'));
  }

  if (!Number.isInteger(capacity) || capacity <= 0) {
    errors.push(buildError('capacity', 'capacity must be a positive integer'));
  }

  if (isRecurring && (!Array.isArray(recurrenceDays) || !recurrenceDays.length)) {
    errors.push(buildError('recurrenceDays', 'recurrenceDays is required when isRecurring is true'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const doctorSlotsValidation = (req) => {
  const errors = [];

  if (!isValidObjectId(req.params.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const dateSlotsValidation = (req) => {
  const errors = [];

  if (!req.query.date) {
    errors.push(buildError('date', 'date is required'));
  }

  if (req.query.doctorId && !isValidObjectId(req.query.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  generateSlotsValidation,
  doctorSlotsValidation,
  dateSlotsValidation
};
