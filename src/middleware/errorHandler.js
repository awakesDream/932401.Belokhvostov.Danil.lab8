function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  res.status(status).json({ error: status === 500 ? 'Внутренняя ошибка сервера.' : error.message, details: error.details || undefined });
}
module.exports = errorHandler;
