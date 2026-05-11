const sendSuccess = (res, options = {}) => {
  const {
    statusCode = 200,
    message = 'Request successful',
    data = null,
    meta = null
  } = options;

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
    timestamp: new Date().toISOString()
  });
};

const sendError = (res, options = {}) => {
  const {
    statusCode = 500,
    message = 'Internal server error',
    errors = null,
    requestId = null
  } = options;

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    requestId,
    timestamp: new Date().toISOString()
  });
};

const buildListResponse = ({ items, meta, message = 'Data fetched successfully' }) => {
  return {
    message,
    data: items,
    meta
  };
};

module.exports = {
  sendSuccess,
  sendError,
  buildListResponse
};
