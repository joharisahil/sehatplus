const { createLogger, format, transports } = require('winston');
const config = require('../config');

const logger = createLogger({
  level: config.logging.level,
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.printf(({ timestamp, level, message, stack, ...meta }) => {
      const payload = {
        timestamp,
        level,
        message,
        ...meta
      };

      if (stack) {
        payload.stack = stack;
      }

      return JSON.stringify(payload);
    })
  ),
  transports: [new transports.Console()]
});

module.exports = logger;
