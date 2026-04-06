export function notFoundHandler(_req, _res, next) {
  next({ status: 404, message: 'Route not found' });
}

export function errorHandler(err, _req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res
      .status(400)
      .json({ message: 'Each photo must be 5MB or smaller' });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({ message: 'You can upload up to 10 photos' });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ message: 'Invalid upload payload' });
  }

  const status = err.status || 500;
  const message = err.message || 'Server error';
  res.status(status).json({ message });
}
