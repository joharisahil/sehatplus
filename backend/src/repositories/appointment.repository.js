const Appointment = require('../models/appointment.model');
const TenantAwareRepository = require('./tenant-aware.repository');

class AppointmentRepository extends TenantAwareRepository {
  findUpcomingByPatientPhone(tenantId, patientId, currentDate) {
    return this.model
      .find({
        tenantId,
        patientId,
        appointmentDate: { $gte: currentDate },
        status: { $in: ['pending', 'confirmed'] }
      })
      .populate('doctorId', 'fullName specialization')
      .populate('slotId', 'startTime endTime')
      .sort({ appointmentDate: 1, createdAt: 1 })
      .limit(10);
  }

  findByStatusAndRange(tenantId, filter = {}, options = {}) {
    const query = {
      tenantId,
      ...filter
    };

    return this.model
      .find(query)
      .populate('patientId', 'fullName phone')
      .populate('doctorId', 'fullName specialization')
      .populate('slotId', 'startTime endTime')
      .sort(options.sort || { appointmentDate: 1, createdAt: 1 })
      .skip(options.skip || 0)
      .limit(options.limit || 20);
  }
}

module.exports = new AppointmentRepository(Appointment);
