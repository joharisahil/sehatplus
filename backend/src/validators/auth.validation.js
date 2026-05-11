const { validateRequiredFields } = require('./common.validation');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginValidation = (req) => {
  const base = validateRequiredFields(req.body, ['email', 'password']);
  const errors = [...base.errors];

  if (req.body.email && !EMAIL_REGEX.test(req.body.email)) {
    errors.push({
      field: 'email',
      message: 'email must be a valid email address'
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  loginValidation
};
