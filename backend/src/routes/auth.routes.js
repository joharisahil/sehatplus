const express = require('express');

const authController = require('../controllers/auth.controller');
const asyncHandler = require('../utils/async-handler');
const { authenticate, requireActiveSubscription } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { loginValidation } = require('../validators/auth.validation');

const router = express.Router();

router.post('/login', validate(loginValidation), asyncHandler(authController.login));
router.get('/me', authenticate, requireActiveSubscription, asyncHandler(authController.me));

module.exports = router;
