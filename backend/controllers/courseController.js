const asyncHandler = require('../utils/asyncHandler')
const Course = require('../models/Course')
const Module = require('../models/Module')
const Lesson = require('../models/Lesson')

const listCourses = asyncHandler(async (req, res) => {
  const filters = {}
  const userId = req.user?.id

  if (userId) {
    filters.creator = userId
  } else {
    filters.isPublished = true
  }

  const courses = await Course.find(filters)
    .populate({
      path: 'modules',
      options: { sort: { order: 1, createdAt: 1 } },
      populate: {
        path: 'lessons',
        options: { sort: { createdAt: 1 } }
      }
    })
    .sort({ createdAt: -1 })

  res.json({ success: true, data: courses })
})

const getCourseById = asyncHandler(async (req, res) => {
  const { id } = req.params

  let course = await Course.findById(id)
    .populate({
      path: 'modules',
      options: { sort: { order: 1, createdAt: 1 } },
      populate: {
        path: 'lessons',
        options: { sort: { createdAt: 1 } }
      }
    })

  // Defensive: ensure lessons array exists on each module
  if (course) {
    for (const mod of course.modules || []) {
      if (!Array.isArray(mod.lessons)) mod.lessons = []
    }
  }

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' })
  }

  const userId = req.user?.id
  // Only the creator can access unpublished courses
  if (!course.isPublished && (!userId || course.creator !== userId)) {
    return res.status(403).json({ success: false, message: 'Forbidden' })
  }

  res.json({ success: true, data: course })
})

const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params
  const course = await Course.findById(id)

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' })
  }

  const userId = req.user?.id

  if (!userId || course.creator !== userId) {
    return res.status(403).json({ success: false, message: 'Forbidden' })
  }

  const modules = await Module.find({ course: course._id })
  const moduleIds = modules.map((m) => m._id)

  await Lesson.deleteMany({ module: { $in: moduleIds } })
  await Module.deleteMany({ _id: { $in: moduleIds } })
  await course.deleteOne()

  res.json({ success: true, message: 'Course deleted' })
})

module.exports = {
  listCourses,
  getCourseById,
  deleteCourse
}
