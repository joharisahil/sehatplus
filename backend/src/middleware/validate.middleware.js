const { StatusCodes } = require('http-status-codes');

const ApiError = require('../utils/api-error');

const validate = (validator) => (req, res, next) => {
  const result = validator(req);

  if (result.isValid) {
    return next();
  }

  return next(
    new ApiError(StatusCodes.BAD_REQUEST, 'Validation failed', result.errors)
  );
};

module.exports = validate;
