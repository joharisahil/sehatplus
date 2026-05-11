const mongoose = require('mongoose');

const { SUBSCRIPTION_STATUSES } = require('../constants/enums');
const { validateRequiredFields } = require('./common.validation');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buildObjectIdError = (field) => ({
  field,
  message: `${field} must be a valid MongoDB ObjectId`
});

const registerTenantValidation = (req) => {
  const base = validateRequiredFields(req.body, [
    'hospitalName',
    'hospitalPhone',
    'phoneNumberId',
    'accessToken',
    'adminFullName',
    'adminEmail',
    'adminPassword'
  ]);

  const errors = [...base.errors];

  if (req.body.adminPassword && req.body.adminPassword.length < 8) {
    errors.push({
      field: 'adminPassword',
      message: 'adminPassword must be at least 8 characters long'
    });
  }

  if (req.body.subscriptionStatus && !Object.values(SUBSCRIPTION_STATUSES).includes(req.body.subscriptionStatus)) {
    errors.push({
      field: 'subscriptionStatus',
      message: 'subscriptionStatus is invalid'
    });
  }

  if (req.body.adminEmail && !EMAIL_REGEX.test(req.body.adminEmail)) {
    errors.push({
      field: 'adminEmail',
      message: 'adminEmail must be a valid email address'
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const tenantIdValidation = (req) => {
  const errors = [];

  if (!mongoose.Types.ObjectId.isValid(req.params.tenantId)) {
    errors.push(buildObjectIdError('tenantId'));
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const disableTenantValidation = (req) => {
  const errors = [];

  if (!mongoose.Types.ObjectId.isValid(req.params.tenantId)) {
    errors.push(buildObjectIdError('tenantId'));
  }

  if (req.body.reason !== undefined && typeof req.body.reason !== 'string') {
    errors.push({
      field: 'reason',
      message: 'reason must be a string'
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  registerTenantValidation,
  tenantIdValidation,
  disableTenantValidation
};
