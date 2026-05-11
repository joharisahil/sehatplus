const { StatusCodes } = require('http-status-codes');

const doctorService = require('../services/doctor.service');
const { sendSuccess } = require('../utils/api-response');

const createDoctor = async (req, res) => {
  const doctor = await doctorService.createDoctor(req.tenantId, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.CREATED,
    message: 'Doctor created successfully',
    data: doctor
  });
};

const listDoctors = async (req, res) => {
  const doctors = await doctorService.listDoctors(req.tenantId, req.query);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Doctors fetched successfully',
    data: doctors
  });
};

const updateDoctor = async (req, res) => {
  const doctor = await doctorService.updateDoctor(req.tenantId, req.params.doctorId, req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Doctor updated successfully',
    data: doctor
  });
};

const deleteDoctor = async (req, res) => {
  const doctor = await doctorService.deleteDoctor(req.tenantId, req.params.doctorId);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Doctor deleted successfully',
    data: doctor
  });
};

module.exports = {
  createDoctor,
  listDoctors,
  updateDoctor,
  deleteDoctor
};
