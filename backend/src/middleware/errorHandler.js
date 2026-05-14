const { config } = require('../config');

/**
 * Central error handler — must have 4 args for Express to treat it as error middleware.
 * @param {Error & { status?: number }} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function errorHandler(err, req, res, next) {
  const status = err.status && Number.isInteger(err.status) ? err.status : 500;
  const payload = {
    error: status === 500 ? 'Internal Server Error' : err.message || 'Error',
    ...(config.nodeEnv === 'development' && status === 500
      ? { detail: err.message, stack: err.stack }
      : {}),
  };
  if (status !== 500) {
    payload.message = err.message;
  }
  res.status(status).json(payload);
}

module.exports = { errorHandler };
