function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Route not found', path: req.originalUrl });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  if (status >= 500) {
    console.error('[notification-service]', err);
  }
  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === 'development' && status >= 500 && { stack: err.stack }),
  });
}

module.exports = { notFoundHandler, errorHandler };
