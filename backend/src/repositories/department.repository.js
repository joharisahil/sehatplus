const Department = require('../models/department.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class DepartmentRepository extends TenantAwareRepository {
  searchByName(tenantId, search, options = {}) {
    const filter = {
      name: {
        $regex: search.trim(),
        $options: 'i'
      }
    };

    if (options.isActive !== undefined) {
      filter.isActive = options.isActive;
    }

    return this.findManyByTenant(tenantId, filter, {
      sort: { name: 1 },
      limit: options.limit || 20
    });
  }
}

module.exports = new DepartmentRepository(Department);
