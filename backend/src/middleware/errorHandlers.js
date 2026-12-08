function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: 'Route not found.' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: messages,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists.' });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier or value.' });
  }

  if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
    return res.status(400).json({ success: false, message: 'Request body must contain valid JSON.' });
  }

  console.error('Request failed:', error.message);
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
}

module.exports = { notFoundHandler, errorHandler };
