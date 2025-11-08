const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const asyncHandler = require('../utils/asyncHandler')
const User = require('../models/User')
const config = require('../config/appConfig')

const signToken = (user) => {
  const payload = {
    sub: user._id.toString(),
    email: user.email,
    name: user.name
  }

  return jwt.sign(payload, config.auth.jwtSecret, {
    expiresIn: config.auth.jwtExpiresIn
  })
}

const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' })
  }

  if (!config.auth.jwtSecret) {
    return res.status(500).json({ success: false, message: 'JWT secret not configured' })
  }

  const existing = await User.findOne({ email })
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' })
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await User.create({
    email,
    name,
    passwordHash
  })

  const token = signToken(user)

  res.status(201).json({
    success: true,
    data: {
      user,
      token
    }
  })
})

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' })
  }

  if (!config.auth.jwtSecret) {
    return res.status(500).json({ success: false, message: 'JWT secret not configured' })
  }

  const user = await User.findOne({ email })

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' })
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash)

  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' })
  }

  const token = signToken(user)

  res.json({
    success: true,
    data: {
      user,
      token
    }
  })
})

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' })
  }

  res.json({ success: true, data: user })
})

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body || {}

  if (!config.auth.jwtSecret) {
    return res.status(500).json({ success: false, message: 'JWT secret not configured' })
  }

  const userId = req.user?.id
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const user = await User.findById(userId)
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' })
  }

  if (typeof name === 'string') {
    user.name = name.trim()
  }

  if (typeof email === 'string' && email.trim() && email.trim().toLowerCase() !== user.email) {
    const existing = await User.findOne({ email: email.trim().toLowerCase() })
    if (existing && existing._id.toString() !== user._id.toString()) {
      return res.status(409).json({ success: false, message: 'Email already in use' })
    }
    user.email = email.trim().toLowerCase()
  }

  await user.save()

  const token = signToken(user)

  return res.json({ success: true, data: { user, token } })
})

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}

  const userId = req.user?.id
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current and new passwords are required' })
  }

  const user = await User.findById(userId)
  if (!user) return res.status(404).json({ success: false, message: 'User not found' })

  const ok = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!ok) return res.status(401).json({ success: false, message: 'Current password is incorrect' })

  user.passwordHash = await bcrypt.hash(newPassword, 10)
  await user.save()

  return res.json({ success: true })
})

const updateAvatar = asyncHandler(async (req, res) => {
  const { avatar } = req.body || {}

  const userId = req.user?.id
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

  if (typeof avatar !== 'string') {
    return res.status(400).json({ success: false, message: 'avatar must be a string' })
  }

  const user = await User.findById(userId)
  if (!user) return res.status(404).json({ success: false, message: 'User not found' })

  const trimmed = avatar.trim()
  user.avatar = trimmed.length > 0 ? trimmed : undefined
  await user.save()

  return res.json({ success: true, data: { user } })
})

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  updateAvatar
}
