const crypto = require('crypto');

function requestIdMiddleware(req, res, next) {
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found`,
    requestId: req.requestId,
  });
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';

  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid identifier for ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    const fields = Object.keys(err.keyPattern || {}).join(', ') || 'field';
    message = `Duplicate value for ${fields}`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
  }

  // Log safely without leaking secrets, tokens, or payment details (NFR09)
  if (statusCode >= 500) {
    console.error(
      JSON.stringify({
        level: 'error',
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode,
        code,
        message,
      })
    );
  }

  res.status(statusCode).json({
    success: false,
    code,
    message,
    requestId: req.requestId,
  });
}

module.exports = { requestIdMiddleware, notFoundHandler, errorHandler };
