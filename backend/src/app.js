const express = require('express');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');

const config = require('./config');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const requestContextMiddleware = require('./middleware/request-context.middleware');
const requestLogger = require('./middleware/request-logger.middleware');
const securityMiddleware = require('./middleware/security.middleware');
const apiRoutes = require('./routes');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy);

app.use(requestContextMiddleware);
app.use(requestLogger);
app.use(securityMiddleware.helmet);
app.use(securityMiddleware.cors);
app.use(securityMiddleware.rateLimiter);
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: `${config.app.name} is running`,
    environment: config.env,
    timestamp: new Date().toISOString()
  });
});

app.use(config.api.prefix, apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
