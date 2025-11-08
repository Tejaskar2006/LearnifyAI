const express = require('express')
const requireAuth = require('../middlewares/auth')
const { generateCourse, regenerateLesson, getCourseGenerationStats } = require('../controllers/generationController')

const router = express.Router()

router.post('/course', requireAuth, generateCourse)
router.post('/lesson/:id', requireAuth, regenerateLesson)
router.get('/course/:courseId/stats', requireAuth, getCourseGenerationStats)

module.exports = router
