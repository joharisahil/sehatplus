require('./config/env');

const http = require('http');
const app = require('./app');
const config = require('./config');
const connectDatabase = require('./config/database');
const validateEnvironment = require('./config/validate-env');
const bootstrapService = require('./services/bootstrap.service');
const logger = require('./utils/logger');

const server = http.createServer(app);

const startServer = async () => {
  try {
    validateEnvironment();
    await connectDatabase();
    await bootstrapService.ensureSuperAdmin();

    server.listen(config.port, () => {
      logger.info(`Server listening on port ${config.port} in ${config.env} mode`);
    });
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`, { stack: error.stack });
    process.exit(1);
  }
};

const shutdown = (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown.`);

  server.close(() => {
    logger.info('HTTP server closed successfully.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection detected', { reason });
});
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception detected', { message: error.message, stack: error.stack });
  process.exit(1);
});

startServer();
