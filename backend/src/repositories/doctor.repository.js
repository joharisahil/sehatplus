const Doctor = require('../models/doctor.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class DoctorRepository extends TenantAwareRepository {
  findActiveByIds(tenantId, ids) {
    return this.model.find({
      tenantId,
      _id: { $in: ids },
      isActive: true
    });
  }

  search(tenantId, search, options = {}) {
    const filter = {
      $or: [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { specialization: { $regex: search.trim(), $options: 'i' } }
      ]
    };

    if (options.isActive !== undefined) {
      filter.isActive = options.isActive;
    }

    return this.model
      .find({
        tenantId,
        ...filter
      })
      .populate('departmentId', 'name')
      .sort({ fullName: 1 })
      .limit(options.limit || 20);
  }
}

module.exports = new DoctorRepository(Doctor);
