const express = require('express')
const { listCourses, getCourseById, deleteCourse } = require('../controllers/courseController')
const requireAuth = require('../middlewares/auth')

const router = express.Router()

router.get('/', listCourses)
router.get('/:id', getCourseById)
router.delete('/:id', requireAuth, deleteCourse)

module.exports = router
