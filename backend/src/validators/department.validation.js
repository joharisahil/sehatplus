const mongoose = require('mongoose');

const buildError = (field, message) => ({ field, message });
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const createDepartmentValidation = (req) => {
  const errors = [];

  if (!req.body.name || typeof req.body.name !== 'string') {
    errors.push(buildError('name', 'name is required'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const departmentIdValidation = (req) => {
  const errors = [];

  if (!isValidObjectId(req.params.departmentId)) {
    errors.push(buildError('departmentId', 'departmentId must be a valid MongoDB ObjectId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const updateDepartmentValidation = (req) => {
  const base = departmentIdValidation(req);
  const errors = [...base.errors];

  if (req.body.name !== undefined && typeof req.body.name !== 'string') {
    errors.push(buildError('name', 'name must be a string'));
  }

  if (req.body.description !== undefined && typeof req.body.description !== 'string') {
    errors.push(buildError('description', 'description must be a string'));
  }

  if (req.body.isActive !== undefined && typeof req.body.isActive !== 'boolean') {
    errors.push(buildError('isActive', 'isActive must be a boolean'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const listDepartmentsValidation = () => ({
  isValid: true,
  errors: []
});

module.exports = {
  createDepartmentValidation,
  updateDepartmentValidation,
  departmentIdValidation,
  listDepartmentsValidation
};
