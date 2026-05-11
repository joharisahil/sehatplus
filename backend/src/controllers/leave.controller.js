const { StatusCodes } = require('http-status-codes');

const leaveService = require('../services/leave.service');
const { sendSuccess } = require('../utils/api-response');

const createLeave = async (req, res) => {
  const leave = await leaveService.createLeave(req.tenantId, req.user._id, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.CREATED,
    message: 'Leave created successfully',
    data: leave
  });
};

const listLeaves = async (req, res) => {
  const leaves = await leaveService.listLeaves(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Leaves fetched successfully',
    data: leaves
  });
};

const cancelLeave = async (req, res) => {
  const leave = await leaveService.cancelLeave(req.tenantId, req.params.leaveId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Leave cancelled successfully',
    data: leave
  });
};

module.exports = {
  createLeave,
  listLeaves,
  cancelLeave
};
