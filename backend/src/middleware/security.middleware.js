const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const config = require('../config');

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || config.cors.origins.includes('*') || config.cors.origins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('CORS policy does not allow this origin'));
  },
  credentials: true
};

const helmetMiddleware = helmet();
const corsMiddleware = cors(corsOptions);

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  }
});

const webhookLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.webhookMax,
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  helmet: helmetMiddleware,
  cors: corsMiddleware,
  rateLimiter: limiter,
  webhookLimiter
};
