const jwt = require('jsonwebtoken')
const config = require('../config/appConfig')

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || ''

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authorization token missing' })
  }

  if (!config.auth.jwtSecret) {
    return res.status(500).json({ success: false, message: 'JWT secret not configured' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, config.auth.jwtSecret)

    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name
    }

    next()
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || ''

  if (!authHeader.startsWith('Bearer ')) {
    return next()
  }

  if (!config.auth.jwtSecret) {
    return next()
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, config.auth.jwtSecret)

    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name
    }
  } catch (error) {
    // Ignore invalid or expired token for optional authentication
  }

  next()
}

requireAuth.requireAuth = requireAuth
requireAuth.optionalAuth = optionalAuth

module.exports = requireAuth

