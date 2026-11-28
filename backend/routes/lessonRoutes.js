const express = require('express')
const { getLessonById, updateLesson, chooseLessonVideo, checkMcqAnswer } = require('../controllers/lessonController')
const requireAuth = require('../middlewares/auth')
const { optionalAuth } = require('../middlewares/auth')

const router = express.Router()

router.get('/:id', optionalAuth, getLessonById)
router.put('/:id', requireAuth, updateLesson)
router.post('/:id/video', requireAuth, chooseLessonVideo)
router.post('/:id/mcq/check', requireAuth, checkMcqAnswer)

module.exports = router
