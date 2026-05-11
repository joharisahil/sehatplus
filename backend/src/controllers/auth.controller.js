const { StatusCodes } = require('http-status-codes');

const { sendSuccess } = require('../utils/api-response');
const authService = require('../services/auth.service');

const login = async (req, res) => {
  const result = await authService.login(req.body);

  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Login successful',
    data: result
  });
};

const me = async (req, res) => {
  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'Authenticated user fetched successfully',
    data: req.user
  });
};

module.exports = {
  login,
  me
};
