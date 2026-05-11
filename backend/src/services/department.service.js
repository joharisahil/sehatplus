const { StatusCodes } = require('http-status-codes');

const departmentRepository = require('../repositories/department.repository');
const doctorRepository = require('../repositories/doctor.repository');
const ApiError = require('../utils/api-error');

class DepartmentService {
  async createDepartment(tenantId, payload) {
    const existing = await departmentRepository.findOneByTenant(tenantId, {
      name: payload.name.trim()
    });

    if (existing) {
      throw new ApiError(StatusCodes.CONFLICT, 'Department with this name already exists');
    }

    return departmentRepository.createForTenant(tenantId, {
      name: payload.name.trim(),
      description: payload.description || '',
      isActive: payload.isActive !== undefined ? payload.isActive : true
    });
  }

  async listDepartments(tenantId, query) {
    const filter = {};

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    if (query.search) {
      filter.name = {
        $regex: query.search.trim(),
        $options: 'i'
      };
    }

    return departmentRepository.findManyByTenant(tenantId, filter, {
      sort: { name: 1 },
      limit: Math.min(Math.max(Number(query.limit) || 50, 1), 100)
    });
  }

  async updateDepartment(tenantId, departmentId, payload) {
    const department = await departmentRepository.findOneByTenant(tenantId, {
      _id: departmentId
    });

    if (!department) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Department not found');
    }

    if (payload.name && payload.name.trim() !== department.name) {
      const existing = await departmentRepository.findOneByTenant(tenantId, {
        name: payload.name.trim()
      });

      if (existing) {
        throw new ApiError(StatusCodes.CONFLICT, 'Department with this name already exists');
      }
    }

    return departmentRepository.updateOneByTenant(
      tenantId,
      { _id: departmentId },
      {
        ...(payload.name ? { name: payload.name.trim() } : {}),
        ...(payload.description !== undefined ? { description: payload.description } : {}),
        ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {})
      }
    );
  }

  async deleteDepartment(tenantId, departmentId) {
    const doctorCount = await doctorRepository.count({
      tenantId,
      departmentId,
      isActive: true
    });

    if (doctorCount > 0) {
      throw new ApiError(
        StatusCodes.CONFLICT,
        'Cannot delete department while active doctors are assigned to it'
      );
    }

    const deleted = await departmentRepository.deleteOneByTenant(tenantId, {
      _id: departmentId
    });

    if (!deleted) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Department not found');
    }

    return deleted;
  }
}

module.exports = new DepartmentService();
