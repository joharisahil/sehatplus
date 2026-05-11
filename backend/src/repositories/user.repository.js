const User = require('../models/user.model');
const BaseRepository = require('./base.repository');

class UserRepository extends BaseRepository {
  findByEmail(email) {
    return this.model.findOne({
      email: email.toLowerCase().trim(),
      isActive: true
    });
  }

  findByEmailWithPassword(email) {
    return this.model
      .findOne({
        email: email.toLowerCase().trim()
      })
      .select('+passwordHash');
  }

  disableUsersByTenantId(tenantId) {
    return this.model.updateMany({ tenantId }, { isActive: false });
  }

  enableUsersByTenantId(tenantId) {
    return this.model.updateMany({ tenantId }, { isActive: true });
  }
}

module.exports = new UserRepository(User);
