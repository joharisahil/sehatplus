const { StatusCodes } = require('http-status-codes');

const { sendSuccess } = require('../utils/api-response');

const getHealth = (req, res) => {
  return sendSuccess(res, {
    statusCode: StatusCodes.OK,
    message: 'API is healthy',
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }
  });
};

module.exports = {
  getHealth
};
