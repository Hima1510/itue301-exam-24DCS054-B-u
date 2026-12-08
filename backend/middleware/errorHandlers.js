function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map(item => item.message)
    return res.status(400).json({ success: false, message: 'Validation failed', errors })
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0]
    const message = field === 'email' ? 'An account with this email already exists' : 'A record with this value already exists'
    return res.status(409).json({ success: false, message })
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path || 'identifier'}` })
  }
  const status = Number.isInteger(err.statusCode) ? err.statusCode : 500
  const message = status >= 500 ? 'Internal server error' : err.message
  if (status >= 500) console.error('[ERROR]', err.message)
  return res.status(status).json({ success: false, message: message || 'Request failed' })
}

module.exports = { notFound, errorHandler }