const { StatusCodes } = require('http-status-codes');

const { sendSuccess } = require('../utils/api-response');
const tenantService = require('../services/tenant.service');

const listTenants = async (req, res) => {
  const result = await tenantService.listTenants(req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Tenants fetched successfully',
    data: result.items,
    meta: result.meta
  });
};

const registerTenant = async (req, res) => {
  const tenant = await tenantService.registerTenant(req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.CREATED,
    message: 'Tenant registered successfully',
    data: tenant
  });
};

const getTenantById = async (req, res) => {
  const tenant = await tenantService.getTenantById(req.params.tenantId, req.user);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Tenant fetched successfully',
    data: tenant
  });
};

const enableTenant = async (req, res) => {
  const tenant = await tenantService.enableTenant(req.params.tenantId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Tenant enabled successfully',
    data: tenant
  });
};

const disableTenant = async (req, res) => {
  const tenant = await tenantService.disableTenant(req.params.tenantId, req.body.reason);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Tenant disabled successfully',
    data: tenant
  });
};

const deleteTenant = async (req, res) => {
  const tenant = await tenantService.deleteTenant(req.params.tenantId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Tenant deleted successfully',
    data: tenant
  });
};

module.exports = {
  listTenants,
  registerTenant,
  getTenantById,
  enableTenant,
  disableTenant,
  deleteTenant
};
