const mongoose = require('mongoose');
const { StatusCodes } = require('http-status-codes');

const { SUBSCRIPTION_STATUSES, USER_ROLES } = require('../constants/enums');
const Tenant = require('../models/tenant.model');
const User = require('../models/user.model');
const tenantRepository = require('../repositories/tenant.repository');
const userRepository = require('../repositories/user.repository');
const ApiError = require('../utils/api-error');
const { hashPassword } = require('./password.service');
const { getPagination, buildPaginationMeta } = require('../utils/pagination.util');
const { buildRegexFilter } = require('../utils/query-filter.util');

class TenantService {
  async registerTenant(payload) {
    const existingTenant = await tenantRepository.findOne({
      $or: [
        { phoneNumberId: payload.phoneNumberId.trim() },
        { hospitalPhone: payload.hospitalPhone.trim() }
      ],
      isDeleted: false
    });

    if (existingTenant) {
      throw new ApiError(StatusCodes.CONFLICT, 'Tenant with provided WhatsApp details already exists');
    }

    const existingAdmin = await User.findOne({
      email: payload.adminEmail.toLowerCase().trim()
    });

    if (existingAdmin) {
      throw new ApiError(StatusCodes.CONFLICT, 'Tenant admin email is already in use');
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const [tenant] = await Tenant.create(
        [
          {
            hospitalName: payload.hospitalName.trim(),
            hospitalPhone: payload.hospitalPhone.trim(),
            phoneNumberId: payload.phoneNumberId.trim(),
            accessToken: payload.accessToken.trim(),
            timezone: payload.timezone?.trim() || 'UTC',
            subscriptionStatus: payload.subscriptionStatus || SUBSCRIPTION_STATUSES.TRIAL,
            subscriptionEndsAt: payload.subscriptionEndsAt || null
          }
        ],
        { session }
      );

      const passwordHash = await hashPassword(payload.adminPassword);

      const [adminUser] = await User.create(
        [
          {
            tenantId: tenant._id,
            fullName: payload.adminFullName.trim(),
            email: payload.adminEmail.toLowerCase().trim(),
            passwordHash,
            role: USER_ROLES.TENANT_ADMIN,
            isActive: true
          }
        ],
        { session }
      );

      await session.commitTransaction();

      return {
        tenant: tenant.toJSON(),
        adminUser: adminUser.toJSON()
      };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async listTenants(query) {
    const { page, limit, skip } = getPagination(query);

    const filter = {
      isDeleted: false
    };

    if (query.subscriptionStatus) {
      filter.subscriptionStatus = query.subscriptionStatus;
    }

    Object.assign(filter, buildRegexFilter(['hospitalName', 'hospitalPhone'], query.search));

    const [items, total] = await Promise.all([
      tenantRepository.findMany(filter, {
        skip,
        limit,
        sort: { createdAt: -1 }
      }),
      tenantRepository.count(filter)
    ]);

    return {
      items,
      meta: buildPaginationMeta({ page, limit, total })
    };
  }

  async getTenantById(tenantId, user) {
    const filter = {
      _id: tenantId,
      isDeleted: false
    };

    if (user.role !== USER_ROLES.SUPER_ADMIN) {
      filter._id = user.tenantId;
    }

    const tenant = await tenantRepository.findOne(filter);

    if (!tenant) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Tenant not found');
    }

    return tenant;
  }

  async enableTenant(tenantId) {
    const tenant = await tenantRepository.updateOne(
      {
        _id: tenantId,
        isDeleted: false
      },
      {
        isActive: true,
        disabledAt: null,
        disabledReason: ''
      }
    );

    if (!tenant) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Tenant not found');
    }

    await userRepository.enableUsersByTenantId(tenant._id);

    return tenant;
  }

  async disableTenant(tenantId, reason = '') {
    const tenant = await tenantRepository.updateOne(
      {
        _id: tenantId,
        isDeleted: false
      },
      {
        isActive: false,
        disabledAt: new Date(),
        disabledReason: reason ? reason.trim() : ''
      }
    );

    if (!tenant) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Tenant not found');
    }

    await userRepository.disableUsersByTenantId(tenant._id);

    return tenant;
  }

  async deleteTenant(tenantId) {
    const tenant = await tenantRepository.updateOne(
      {
        _id: tenantId,
        isDeleted: false
      },
      {
        isDeleted: true,
        deletedAt: new Date(),
        isActive: false,
        subscriptionStatus: SUBSCRIPTION_STATUSES.CANCELLED
      }
    );

    if (!tenant) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Tenant not found');
    }

    await userRepository.disableUsersByTenantId(tenant._id);

    return tenant;
  }
}

module.exports = new TenantService();
