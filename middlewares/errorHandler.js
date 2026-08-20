const ApiResponse = require('../utils/ApiResponse');

/**
 * Error handler terpusat. Menangkap AppError yang dilempar dari
 * service/controller mana pun, sehingga format error selalu konsisten (Task 6).
 */
module.exports = (err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : 'Internal server error';
  const details = err.details || err.message;

  return ApiResponse.error(res, { message, details, statusCode });
};
