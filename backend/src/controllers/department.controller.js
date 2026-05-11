const { StatusCodes } = require('http-status-codes');

const departmentService = require('../services/department.service');
const { sendSuccess } = require('../utils/api-response');

const createDepartment = async (req, res) => {
  const department = await departmentService.createDepartment(req.tenantId, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.CREATED,
    message: 'Department created successfully',
    data: department
  });
};

const listDepartments = async (req, res) => {
  const departments = await departmentService.listDepartments(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Departments fetched successfully',
    data: departments
  });
};

const updateDepartment = async (req, res) => {
  const department = await departmentService.updateDepartment(
    req.tenantId,
    req.params.departmentId,
    req.body
  );

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Department updated successfully',
    data: department
  });
};

const deleteDepartment = async (req, res) => {
  const department = await departmentService.deleteDepartment(req.tenantId, req.params.departmentId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Department deleted successfully',
    data: department
  });
};

module.exports = {
  createDepartment,
  listDepartments,
  updateDepartment,
  deleteDepartment
};
