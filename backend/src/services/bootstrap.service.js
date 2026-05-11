const config = require('../config');
const { USER_ROLES } = require('../constants/enums');
const userRepository = require('../repositories/user.repository');
const logger = require('../utils/logger');
const { hashPassword } = require('./password.service');

class BootstrapService {
  async ensureSuperAdmin() {
    if (!config.superAdmin.email || !config.superAdmin.password || !config.superAdmin.name) {
      logger.warn('Super admin bootstrap skipped because credentials are missing in environment');
      return;
    }

    const existingSuperAdmin = await userRepository.findOne({
      email: config.superAdmin.email.toLowerCase().trim(),
      role: USER_ROLES.SUPER_ADMIN
    });

    if (existingSuperAdmin) {
      return;
    }

    const passwordHash = await hashPassword(config.superAdmin.password);

    await userRepository.create({
      tenantId: null,
      fullName: config.superAdmin.name.trim(),
      email: config.superAdmin.email.toLowerCase().trim(),
      passwordHash,
      role: USER_ROLES.SUPER_ADMIN,
      isActive: true
    });

    logger.info('Super admin account bootstrapped successfully');
  }
}

module.exports = new BootstrapService();
