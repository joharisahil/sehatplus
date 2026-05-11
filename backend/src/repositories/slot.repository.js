const Slot = require('../models/slot.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class SlotRepository extends TenantAwareRepository {
  findAvailableSlotsByDoctorAndRange(tenantId, doctorId, startDate, endDate) {
    return this.model
      .find({
        tenantId,
        doctorId,
        startTime: {
          $gte: startDate,
          $lt: endDate
        },
        status: { $in: ['available', 'reserved', 'booked'] }
      })
      .sort({ startTime: 1 });
  }

  findByDoctorAndRange(tenantId, doctorId, startDate, endDate) {
    return this.model
      .find({
        tenantId,
        doctorId,
        startTime: {
          $gte: startDate,
          $lte: endDate
        }
      })
      .sort({ startTime: 1 });
  }
}

module.exports = new SlotRepository(Slot);
