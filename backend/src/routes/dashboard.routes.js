const express = require('express');

const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorize, requireActiveSubscription } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const validate = require('../middleware/validate.middleware');
const {
  appointmentFeedValidation,
  revenueStatisticsValidation,
  searchValidation
} = require('../validators/dashboard.validation');

const router = express.Router();

router.use(authenticate, requireActiveSubscription, authorize('tenant_admin', 'receptionist'));

router.get('/overview', asyncHandler(dashboardController.getOverview));
router.get('/appointments/today', validate(appointmentFeedValidation), asyncHandler(dashboardController.getTodayAppointments));
router.get('/appointments/upcoming', validate(appointmentFeedValidation), asyncHandler(dashboardController.getUpcomingAppointments));
router.get('/appointments/past', validate(appointmentFeedValidation), asyncHandler(dashboardController.getPastAppointments));
router.get('/statistics/appointments', asyncHandler(dashboardController.getAppointmentStatistics));
router.get('/statistics/revenue', validate(revenueStatisticsValidation), asyncHandler(dashboardController.getRevenueStatistics));
router.get('/search/patients', validate(searchValidation), asyncHandler(dashboardController.searchPatients));
router.get('/search/doctors', validate(searchValidation), asyncHandler(dashboardController.searchDoctors));

module.exports = router;
