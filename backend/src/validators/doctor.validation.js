const mongoose = require('mongoose');

const buildError = (field, message) => ({ field, message });
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const createDoctorValidation = (req) => {
  const errors = [];

  if (!req.body.departmentId || !isValidObjectId(req.body.departmentId)) {
    errors.push(buildError('departmentId', 'departmentId must be a valid MongoDB ObjectId'));
  }

  if (!req.body.fullName || typeof req.body.fullName !== 'string') {
    errors.push(buildError('fullName', 'fullName is required'));
  }

  if (req.body.consultationFee !== undefined && Number(req.body.consultationFee) < 0) {
    errors.push(buildError('consultationFee', 'consultationFee must be greater than or equal to 0'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const doctorIdValidation = (req) => {
  const errors = [];

  if (!isValidObjectId(req.params.doctorId)) {
    errors.push(buildError('doctorId', 'doctorId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const updateDoctorValidation = (req) => {
  const base = doctorIdValidation(req);
  const errors = [...base.errors];

  if (req.body.departmentId !== undefined && !isValidObjectId(req.body.departmentId)) {
    errors.push(buildError('departmentId', 'departmentId must be a valid MongoDB ObjectId'));
  }

  if (req.body.consultationFee !== undefined && Number(req.body.consultationFee) < 0) {
    errors.push(buildError('consultationFee', 'consultationFee must be greater than or equal to 0'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const listDoctorsValidation = () => ({
  isValid: true,
  errors: []
});

module.exports = {
  createDoctorValidation,
  updateDoctorValidation,
  doctorIdValidation,
  listDoctorsValidation
};
