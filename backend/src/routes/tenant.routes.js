const express = require('express');

const tenantController = require('../controllers/tenant.controller');
const asyncHandler = require('../utils/async-handler');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { requireTenantScope } = require('../middleware/tenant.middleware');
const validate = require('../middleware/validate.middleware');
const {
  registerTenantValidation,
  tenantIdValidation,
  disableTenantValidation
} = require('../validators/tenant.validation');

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize('super_admin'),
  validate(registerTenantValidation),
  asyncHandler(tenantController.registerTenant)
);
router.get('/', authenticate, authorize('super_admin'), asyncHandler(tenantController.listTenants));
router.get(
  '/:tenantId',
  authenticate,
  authorize('super_admin', 'tenant_admin', 'receptionist'),
  requireTenantScope,
  validate(tenantIdValidation),
  asyncHandler(tenantController.getTenantById)
);
router.patch(
  '/:tenantId/enable',
  authenticate,
  authorize('super_admin'),
  validate(tenantIdValidation),
  asyncHandler(tenantController.enableTenant)
);
router.patch(
  '/:tenantId/disable',
  authenticate,
  authorize('super_admin'),
  validate(disableTenantValidation),
  asyncHandler(tenantController.disableTenant)
);
router.delete(
  '/:tenantId',
  authenticate,
  authorize('super_admin'),
  validate(tenantIdValidation),
  asyncHandler(tenantController.deleteTenant)
);

module.exports = router;
