const mongoose = require('mongoose');

const buildError = (field, message) => ({ field, message });
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const createAppointmentValidation = (req) => {
  const errors = [];
  const { patientId, doctorId, slotId } = req.body;

  if (!patientId || !isValidObjectId(patientId)) {
    errors.push(buildError('patientId', 'patientId must be a valid MongoDB ObjectId'));
  }

  if (!doctorId || !isValidObjectId(doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  if (!slotId || !isValidObjectId(slotId)) {
    errors.push(buildError('slotId', 'slotId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const appointmentIdValidation = (req) => {
  const errors = [];

  if (!isValidObjectId(req.params.appointmentId)) {
    errors.push(buildError('appointmentId', 'appointmentId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const appointmentListValidation = (req) => {
  const errors = [];

  if (req.query.doctorId && !isValidObjectId(req.query.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  if (req.query.patientId && !isValidObjectId(req.query.patientId)) {
    errors.push(buildError('patientId', 'patientId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  createAppointmentValidation,
  appointmentIdValidation,
  appointmentListValidation
};
