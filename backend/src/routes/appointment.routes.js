const express = require('express');

const appointmentController = require('../controllers/appointment.controller');
const { authenticate, authorize, requireActiveSubscription } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const validate = require('../middleware/validate.middleware');
const {
  createAppointmentValidation,
  appointmentIdValidation,
  appointmentListValidation
} = require('../validators/appointment.validation');

const router = express.Router();

router.use(authenticate, requireActiveSubscription, authorize('tenant_admin', 'receptionist'));

router.post('/', validate(createAppointmentValidation), asyncHandler(appointmentController.createAppointment));
router.patch('/:appointmentId/cancel', validate(appointmentIdValidation), asyncHandler(appointmentController.cancelAppointment));
router.get('/upcoming', validate(appointmentListValidation), asyncHandler(appointmentController.listUpcomingAppointments));
router.get('/past', validate(appointmentListValidation), asyncHandler(appointmentController.listPastAppointments));

module.exports = router;
