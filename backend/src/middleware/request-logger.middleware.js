const config = require('../config');
const morgan = require('morgan');
const logger = require('../utils/logger');

const stream = {
  write: (message) => {
    logger.info(message.trim());
  }
};

module.exports = morgan((tokens, req, res) => {
  const payload = {
    requestId: req.requestId,
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: Number(tokens.status(req, res)),
    contentLength: tokens.res(req, res, 'content-length'),
    responseTimeMs: Number(tokens['response-time'](req, res)),
    ip: tokens['remote-addr'](req, res),
    userAgent: tokens['user-agent'](req, res)
  };

  if (config.logging.logRequestBody && req.body && Object.keys(req.body).length) {
    payload.body = req.body;
  }

  return JSON.stringify(payload);
}, { stream });
