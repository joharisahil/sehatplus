const BaseService = require('./base.service');
const Tenant = require('../models/tenant.model');
const BaseRepository = require('../repositories/base.repository');

class TenantContextService extends BaseService {
  async getTenantByPhoneNumberId(phoneNumberId) {
    return this.repository.findOne({
      phoneNumberId,
      isDeleted: false
    });
  }
}

module.exports = new TenantContextService(new BaseRepository(Tenant));
