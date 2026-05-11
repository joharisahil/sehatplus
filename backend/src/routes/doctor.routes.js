const express = require('express');

const doctorController = require('../controllers/doctor.controller');
const { authenticate, authorize, requireActiveSubscription } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const validate = require('../middleware/validate.middleware');
const {
  createDoctorValidation,
  updateDoctorValidation,
  doctorIdValidation,
  listDoctorsValidation
} = require('../validators/doctor.validation');

const router = express.Router();

router.use(authenticate, requireActiveSubscription, authorize('tenant_admin', 'receptionist'));

router.post('/', validate(createDoctorValidation), asyncHandler(doctorController.createDoctor));
router.get('/', validate(listDoctorsValidation), asyncHandler(doctorController.listDoctors));
router.patch('/:doctorId', validate(updateDoctorValidation), asyncHandler(doctorController.updateDoctor));
router.delete('/:doctorId', validate(doctorIdValidation), asyncHandler(doctorController.deleteDoctor));

module.exports = router;
