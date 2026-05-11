const config = require('../config');

const getPagination = (query = {}) => {
  const page = Math.max(Number(query.page) || config.pagination.defaultPage, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || config.pagination.defaultLimit, 1),
    config.pagination.maxLimit
  );
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip
  };
};

const buildPaginationMeta = ({ page, limit, total }) => {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    hasNextPage: page * limit < total,
    hasPreviousPage: page > 1
  };
};

module.exports = {
  getPagination,
  buildPaginationMeta
};
