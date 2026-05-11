const { StatusCodes } = require('http-status-codes');

const ApiError = require('../utils/api-error');
const { sendError } = require('../utils/api-response');
const logger = require('../utils/logger');

const notFoundHandler = (req, res, next) => {
  next(new ApiError(StatusCodes.NOT_FOUND, `Route not found: ${req.originalUrl}`));
};

const errorHandler = (error, req, res, next) => {
  let normalizedError = error;

  if (error.name === 'ValidationError') {
    normalizedError = new ApiError(
      StatusCodes.BAD_REQUEST,
      'Validation failed',
      Object.values(error.errors).map((item) => ({
        field: item.path,
        message: item.message
      }))
    );
  }

  if (error.code === 11000) {
    normalizedError = new ApiError(
      StatusCodes.CONFLICT,
      'Duplicate resource conflict',
      error.keyValue || null
    );
  }

  if (error.name === 'CastError') {
    normalizedError = new ApiError(
      StatusCodes.BAD_REQUEST,
      `Invalid value for ${error.path}`,
      {
        field: error.path,
        value: error.value
      }
    );
  }

  const statusCode = normalizedError.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  const isOperational = normalizedError.isOperational || false;

  logger.error(normalizedError.message, {
    requestId: req.requestId,
    statusCode,
    path: req.originalUrl,
    method: req.method,
    stack: normalizedError.stack
  });

  return sendError(res, {
    statusCode,
    message: isOperational ? normalizedError.message : 'Something went wrong',
    errors: normalizedError.details || null,
    requestId: req.requestId
  });
};

module.exports = {
  notFoundHandler,
  errorHandler
};
