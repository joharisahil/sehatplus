const Tenant = require('../models/tenant.model');
const BaseRepository = require('./base.repository');

class TenantRepository extends BaseRepository {
  findActiveByPhoneNumberId(phoneNumberId) {
    return this.findOne({
      phoneNumberId,
      isDeleted: false
    });
  }
}

module.exports = new TenantRepository(Tenant);
