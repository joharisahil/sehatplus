const Appointment = require('../models/appointment.model');
const Patient = require('../models/patient.model');
const Doctor = require('../models/doctor.model');
const Department = require('../models/department.model');

class DashboardRepository {
  findAppointments(tenantId, filter = {}, options = {}) {
    return Appointment.find({
      tenantId,
      ...filter
    })
      .populate('patientId', 'fullName phone')
      .populate('doctorId', 'fullName specialization consultationFee')
      .populate('departmentId', 'name')
      .populate('slotId', 'startTime endTime')
      .sort(options.sort || { appointmentDate: 1, createdAt: 1 })
      .skip(options.skip || 0)
      .limit(options.limit || 20);
  }

  countAppointments(tenantId, filter = {}) {
    return Appointment.countDocuments({
      tenantId,
      ...filter
    });
  }

  aggregateAppointments(pipeline = []) {
    return Appointment.aggregate(pipeline);
  }

  searchPatients(tenantId, search, limit = 20) {
    return Patient.find({
      tenantId,
      $or: [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { phone: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } }
      ]
    })
      .sort({ fullName: 1 })
      .limit(limit);
  }

  searchDoctors(tenantId, search, limit = 20) {
    return Doctor.find({
      tenantId,
      $or: [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { specialization: { $regex: search.trim(), $options: 'i' } }
      ]
    })
      .populate('departmentId', 'name')
      .sort({ fullName: 1 })
      .limit(limit);
  }

  countPatients(tenantId) {
    return Patient.countDocuments({ tenantId });
  }

  countDoctors(tenantId, filter = {}) {
    return Doctor.countDocuments({ tenantId, ...filter });
  }

  countDepartments(tenantId, filter = {}) {
    return Department.countDocuments({ tenantId, ...filter });
  }
}

module.exports = new DashboardRepository();
