const BaseRepository = require('./base.repository');

class TenantAwareRepository extends BaseRepository {
  withTenant(tenantId, filter = {}) {
    return {
      tenantId,
      ...filter
    };
  }

  createForTenant(tenantId, payload) {
    return this.create({
      ...payload,
      tenantId
    });
  }

  findOneByTenant(tenantId, filter = {}, options = {}) {
    return this.findOne(this.withTenant(tenantId, filter), options);
  }

  findManyByTenant(tenantId, filter = {}, options = {}) {
    return this.findMany(this.withTenant(tenantId, filter), options);
  }

  updateOneByTenant(tenantId, filter = {}, payload = {}, options = {}) {
    return this.updateOne(this.withTenant(tenantId, filter), payload, options);
  }

  deleteOneByTenant(tenantId, filter = {}) {
    return this.deleteOne(this.withTenant(tenantId, filter));
  }
}

module.exports = TenantAwareRepository;
