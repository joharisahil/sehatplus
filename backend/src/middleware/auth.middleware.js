const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');

const config = require('../config');
const { SUBSCRIPTION_STATUSES, USER_ROLES } = require('../constants/enums');
const ApiError = require('../utils/api-error');
const User = require('../models/user.model');
const Tenant = require('../models/tenant.model');

const extractBearerToken = (req) => {
  const authorization = req.headers.authorization || '';

  if (authorization.startsWith('Bearer ')) {
    return authorization.slice(7).trim();
  }

  return null;
};

const authenticate = async (req, res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Authentication token is required'));
  }

  try {
    const payload = jwt.verify(token, config.jwt.accessSecret);
    const userFilter = {
      _id: payload.sub,
      isActive: true
    };

    if (payload.tenantId) {
      userFilter.tenantId = payload.tenantId;
    }

    const user = await User.findOne(userFilter).select('-passwordHash');

    if (!user) {
      return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid authentication token'));
    }

    let tenant = null;

    if (user.tenantId) {
      tenant = await Tenant.findOne({
        _id: user.tenantId,
        isDeleted: false
      }).select('+accessToken');

      if (!tenant) {
        return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Tenant is no longer available'));
      }
    }

    req.auth = payload;
    req.user = user;
    req.tenant = tenant;
    req.tenantId = user.tenantId || null;

    return next();
  } catch (error) {
    return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Authentication token is invalid'));
  }
};

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Authentication required'));
  }

  if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'You do not have permission to perform this action'));
  }

  return next();
};

const requireActiveSubscription = (req, res, next) => {
  if (req.user?.role === USER_ROLES.SUPER_ADMIN) {
    return next();
  }

  if (!req.tenant) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'Tenant context is required'));
  }

  const isSubscriptionActive =
    req.tenant.isActive &&
    !req.tenant.isDeleted &&
    [SUBSCRIPTION_STATUSES.ACTIVE, SUBSCRIPTION_STATUSES.TRIAL].includes(req.tenant.subscriptionStatus);

  if (!isSubscriptionActive) {
    return next(
      new ApiError(
        StatusCodes.FORBIDDEN,
        'Tenant subscription is inactive. Dashboard access is blocked.'
      )
    );
  }

  return next();
};

module.exports = {
  authenticate,
  authorize,
  requireActiveSubscription
};
