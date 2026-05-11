const express = require('express');

const webhookController = require('../controllers/webhook.controller');
const asyncHandler = require('../utils/async-handler');
const securityMiddleware = require('../middleware/security.middleware');
const {
  resolveTenantFromWebhook,
  requireActiveTenantForWebhook
} = require('../middleware/tenant.middleware');

const router = express.Router();

router.get('/', webhookController.verifyWebhook);
router.post(
  '/',
  securityMiddleware.webhookLimiter,
  asyncHandler(resolveTenantFromWebhook),
  asyncHandler(requireActiveTenantForWebhook),
  asyncHandler(webhookController.receiveWebhook)
);

module.exports = router;
