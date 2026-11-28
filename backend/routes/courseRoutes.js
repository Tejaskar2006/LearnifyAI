const express = require('express')
const { listCourses, getCourseById, deleteCourse } = require('../controllers/courseController')
const requireAuth = require('../middlewares/auth')
const { optionalAuth } = require('../middlewares/auth')

const router = express.Router()

router.get('/', requireAuth, listCourses)
router.get('/:id', optionalAuth, getCourseById)
router.delete('/:id', requireAuth, deleteCourse)

module.exports = router
