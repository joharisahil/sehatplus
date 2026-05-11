const mongoose = require('mongoose');

const config = require('./index');
const logger = require('../utils/logger');

const connectDatabase = async () => {
  if (!config.database.uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(config.database.uri, {
    autoIndex: false,
    maxPoolSize: config.database.maxPoolSize,
    minPoolSize: config.database.minPoolSize,
    serverSelectionTimeoutMS: config.database.serverSelectionTimeoutMs,
    socketTimeoutMS: config.database.socketTimeoutMs
  });

  logger.info('MongoDB connected successfully');
};

module.exports = connectDatabase;
