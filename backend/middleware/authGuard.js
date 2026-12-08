const jwt = require('jsonwebtoken')

module.exports = function authGuard(req, res, next) {
  const header = req.get('Authorization') || ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Authentication token is required' })
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (!payload.id || !payload.role) throw new Error('Invalid token payload')
    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return res.status(401).json({ success: false, message: 'Authentication token is invalid or expired' })
  }
}