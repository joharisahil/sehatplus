const { StatusCodes } = require('http-status-codes');

const { SUBSCRIPTION_STATUSES, USER_ROLES } = require('../constants/enums');
const Tenant = require('../models/tenant.model');
const ApiError = require('../utils/api-error');

const resolveTenantFromWebhook = async (req, res, next) => {
  const phoneNumberId =
    req.body?.entry?.[0]?.changes?.[0]?.value?.metadata?.phone_number_id || null;

  if (!phoneNumberId) {
    return next(new ApiError(StatusCodes.BAD_REQUEST, 'phone_number_id is missing from webhook payload'));
  }

  const tenant = await Tenant.findOne({
    phoneNumberId,
    isDeleted: false
  }).select('+accessToken');

  if (!tenant) {
    return next(new ApiError(StatusCodes.NOT_FOUND, 'Tenant not found for provided phone_number_id'));
  }

  req.tenant = tenant;
  req.tenantId = tenant._id;
  req.tenantContext = {
    tenantId: tenant._id,
    phoneNumberId: tenant.phoneNumberId,
    hospitalName: tenant.hospitalName
  };

  return next();
};

const requireActiveTenantForWebhook = async (req, res, next) => {
  if (!req.tenant) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'Tenant context is required'));
  }

  const subscriptionActive =
    req.tenant.isActive &&
    !req.tenant.isDeleted &&
    [SUBSCRIPTION_STATUSES.ACTIVE, SUBSCRIPTION_STATUSES.TRIAL].includes(req.tenant.subscriptionStatus);

  if (!subscriptionActive) {
    req.webhookIgnored = true;
    return next();
  }

  return next();
};

const requireTenantScope = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Authentication required'));
  }

  if (req.user.role === USER_ROLES.SUPER_ADMIN) {
    return next();
  }

  if (!req.tenantId) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'Tenant context is required'));
  }

  const routeTenantId = req.params.tenantId || req.body.tenantId || req.query.tenantId;

  if (routeTenantId && routeTenantId.toString() !== req.tenantId.toString()) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'You cannot access another tenant scope'));
  }

  return next();
};

module.exports = {
  resolveTenantFromWebhook,
  requireActiveTenantForWebhook,
  requireTenantScope
};
