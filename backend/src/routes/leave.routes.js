const express = require('express');

const leaveController = require('../controllers/leave.controller');
const { authenticate, authorize, requireActiveSubscription } = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');
const validate = require('../middleware/validate.middleware');
const {
  createLeaveValidation,
  leaveListValidation,
  leaveIdValidation
} = require('../validators/leave.validation');

const router = express.Router();

router.use(authenticate, requireActiveSubscription, authorize('tenant_admin', 'receptionist'));

router.post('/', validate(createLeaveValidation), asyncHandler(leaveController.createLeave));
router.get('/', validate(leaveListValidation), asyncHandler(leaveController.listLeaves));
router.patch('/:leaveId/cancel', validate(leaveIdValidation), asyncHandler(leaveController.cancelLeave));

module.exports = router;
