function errorHandler(err, req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Uploaded file is too large.' });
  }
  const status = err?.status || err?.statusCode || 500;
  const payload = {
    error: status >= 500 ? 'Internal server error' : err.message || 'Request failed',
  };
  if (err?.details) {
    payload.details = err.details;
  }
  if (status >= 500) {
    console.error('[api:error]', err);
  }
  return res.status(status).json(payload);
}

module.exports = { errorHandler };
