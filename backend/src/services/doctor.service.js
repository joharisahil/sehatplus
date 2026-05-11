const { StatusCodes } = require('http-status-codes');

const doctorRepository = require('../repositories/doctor.repository');
const departmentRepository = require('../repositories/department.repository');
const leaveRepository = require('../repositories/leave.repository');
const ApiError = require('../utils/api-error');

class DoctorService {
  async ensureDepartment(tenantId, departmentId) {
    const department = await departmentRepository.findOneByTenant(tenantId, {
      _id: departmentId,
      isActive: true
    });

    if (!department) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Department not found');
    }

    return department;
  }

  async createDoctor(tenantId, payload) {
    await this.ensureDepartment(tenantId, payload.departmentId);

    return doctorRepository.createForTenant(tenantId, {
      departmentId: payload.departmentId,
      fullName: payload.fullName.trim(),
      specialization: payload.specialization || '',
      qualification: payload.qualification || '',
      experienceYears: payload.experienceYears || 0,
      consultationFee: payload.consultationFee || 0,
      isActive: payload.isActive !== undefined ? payload.isActive : true
    });
  }

  async listDoctors(tenantId, query) {
    const filter = {};

    if (query.departmentId) {
      filter.departmentId = query.departmentId;
    }

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    if (query.search) {
      filter.$or = [
        { fullName: { $regex: query.search.trim(), $options: 'i' } },
        { specialization: { $regex: query.search.trim(), $options: 'i' } }
      ];
    }

    return doctorRepository.model
      .find({
        tenantId,
        ...filter
      })
      .populate('departmentId', 'name')
      .sort({ fullName: 1 })
      .limit(Math.min(Math.max(Number(query.limit) || 50, 1), 100));
  }

  async updateDoctor(tenantId, doctorId, payload) {
    const doctor = await doctorRepository.findOneByTenant(tenantId, {
      _id: doctorId
    });

    if (!doctor) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Doctor not found');
    }

    if (payload.departmentId) {
      await this.ensureDepartment(tenantId, payload.departmentId);
    }

    return doctorRepository.updateOneByTenant(
      tenantId,
      { _id: doctorId },
      {
        ...(payload.departmentId ? { departmentId: payload.departmentId } : {}),
        ...(payload.fullName ? { fullName: payload.fullName.trim() } : {}),
        ...(payload.specialization !== undefined ? { specialization: payload.specialization } : {}),
        ...(payload.qualification !== undefined ? { qualification: payload.qualification } : {}),
        ...(payload.experienceYears !== undefined ? { experienceYears: payload.experienceYears } : {}),
        ...(payload.consultationFee !== undefined ? { consultationFee: payload.consultationFee } : {}),
        ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {})
      }
    );
  }

  async deleteDoctor(tenantId, doctorId) {
    const activeLeaves = await leaveRepository.count({
      tenantId,
      doctorId,
      status: 'scheduled'
    });

    if (activeLeaves > 0) {
      throw new ApiError(StatusCodes.CONFLICT, 'Cannot delete doctor with scheduled leaves');
    }

    const deleted = await doctorRepository.deleteOneByTenant(tenantId, {
      _id: doctorId
    });

    if (!deleted) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Doctor not found');
    }

    return deleted;
  }
}

module.exports = new DoctorService();
