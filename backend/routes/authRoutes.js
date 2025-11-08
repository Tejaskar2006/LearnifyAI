const express = require('express')
const requireAuth = require('../middlewares/auth')
const { register, login, getProfile, updateProfile, changePassword, updateAvatar } = require('../controllers/authController')

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', requireAuth, getProfile)
router.put('/me', requireAuth, updateProfile)
router.post('/me/password', requireAuth, changePassword)
router.put('/me/avatar', requireAuth, updateAvatar)

module.exports = router
