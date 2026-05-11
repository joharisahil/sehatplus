const express = require('express');

const slotController = require('../controllers/slot.controller');
const { authenticate, authorize, requireActiveSubscription } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const validate = require('../middleware/validate.middleware');
const {
  generateSlotsValidation,
  doctorSlotsValidation,
  dateSlotsValidation
} = require('../validators/slot.validation');

const router = express.Router();

router.use(authenticate, requireActiveSubscription, authorize('tenant_admin', 'receptionist'));

router.post('/generate', validate(generateSlotsValidation), asyncHandler(slotController.generateSlots));
router.get('/doctor/:doctorId', validate(doctorSlotsValidation), asyncHandler(slotController.listDoctorSlots));
router.get('/date', validate(dateSlotsValidation), asyncHandler(slotController.listDateSlots));

module.exports = router;
