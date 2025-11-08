const express = require('express')
const requireAuth = require('../middlewares/auth')
const {
  updateLessonProgress,
  getCourseProgress,
  getUserProgressStats
} = require('../controllers/progressController')

const router = express.Router()

// Update lesson progress (mark as completed/incomplete)
router.put('/lesson/:lessonId', requireAuth, updateLessonProgress)

// Get progress for a specific course
router.get('/course/:courseId', requireAuth, getCourseProgress)

// Get user's overall progress statistics
router.get('/stats', requireAuth, getUserProgressStats)

module.exports = router
