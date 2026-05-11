const { StatusCodes } = require('http-status-codes');

const { SUBSCRIPTION_STATUSES, USER_ROLES } = require('../constants/enums');
const userRepository = require('../repositories/user.repository');
const tenantRepository = require('../repositories/tenant.repository');
const ApiError = require('../utils/api-error');
const { comparePassword } = require('./password.service');
const { generateAuthTokens } = require('./token.service');

class AuthService {
  async login(payload) {
    const user = await userRepository.findByEmailWithPassword(payload.email);

    if (!user || !user.isActive) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid email or password');
    }

    const passwordMatches = await comparePassword(payload.password, user.passwordHash);

    if (!passwordMatches) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid email or password');
    }

    let tenant = null;

    if (user.role !== USER_ROLES.SUPER_ADMIN) {
      tenant = await tenantRepository.findById(user.tenantId);

      if (!tenant || tenant.isDeleted) {
        throw new ApiError(StatusCodes.FORBIDDEN, 'Tenant account is unavailable');
      }

      const subscriptionActive =
        tenant.isActive &&
        [SUBSCRIPTION_STATUSES.ACTIVE, SUBSCRIPTION_STATUSES.TRIAL].includes(tenant.subscriptionStatus);

      if (!subscriptionActive) {
        throw new ApiError(
          StatusCodes.FORBIDDEN,
          'Tenant subscription is inactive. Dashboard login is blocked.'
        );
      }
    }

    user.lastLoginAt = new Date();
    await user.save();

    const tokens = generateAuthTokens(user);
    const safeUser = user.toObject();
    delete safeUser.passwordHash;

    return {
      user: safeUser,
      tenant,
      tokens
    };
  }
}

module.exports = new AuthService();
