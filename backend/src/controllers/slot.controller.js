const { StatusCodes } = require('http-status-codes');

const slotService = require('../services/slot.service');
const { sendSuccess } = require('../utils/api-response');

const generateSlots = async (req, res) => {
  const result = await slotService.generateSlots(req.tenantId, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.CREATED,
    message: 'Slots generated successfully',
    data: result
  });
};

const listDoctorSlots = async (req, res) => {
  const slots = await slotService.listDoctorSlots(req.tenantId, req.params.doctorId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Doctor slots fetched successfully',
    data: slots
  });
};

const listDateSlots = async (req, res) => {
  const slots = await slotService.listDateSlots(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Date-wise slots fetched successfully',
    data: slots
  });
};

module.exports = {
  generateSlots,
  listDoctorSlots,
  listDateSlots
};
