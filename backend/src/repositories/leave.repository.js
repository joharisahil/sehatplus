const Leave = require('../models/leave.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class LeaveRepository extends TenantAwareRepository {
  findActiveByDoctorAndRange(tenantId, doctorId, startDate, endDate) {
    return this.model.find({
      tenantId,
      doctorId,
      status: 'scheduled',
      startDate: { $lte: endDate },
      endDate: { $gte: startDate }
    });
  }
}

module.exports = new LeaveRepository(Leave);
