const asyncHandler = require('../utils/asyncHandler')
const UserProgress = require('../models/UserProgress')
const Course = require('../models/Course')
const Module = require('../models/Module')
const Lesson = require('../models/Lesson')

// Mark lesson as completed/incomplete
const updateLessonProgress = asyncHandler(async (req, res) => {
  const { lessonId } = req.params
  const { completed, timeSpent, quizScore } = req.body

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  // Verify lesson exists
  const lesson = await Lesson.findById(lessonId).populate('module')
  if (!lesson) {
    return res.status(404).json({ success: false, message: 'Lesson not found' })
  }

  const course = await Course.findById(lesson.module.course)
  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' })
  }

  if (!course.isPublished && course.creator !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Access denied' })
  }

  // Update or create progress record
  const progress = await UserProgress.findOneAndUpdate(
    { user: req.user.id, lesson: lessonId },
    {
      course: lesson.module.course,
      completed: completed || false,
      timeSpent: timeSpent || 0,
      quizScore: quizScore,
      lastAccessed: new Date()
    },
    { upsert: true, new: true }
  )

  res.json({ success: true, data: progress })
})

// Get progress for a specific course
const getCourseProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  // Verify course exists
  const course = await Course.findById(courseId)
  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' })
  }

  // If course is private/unpublished and doesn't belong to this user, deny access
  if (!course.isPublished && course.creator !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Access denied' })
  }

  // Get all progress for this course's lessons
  const progressRecords = await UserProgress.find({
    user: req.user.id,
    course: courseId
  }).populate('lesson')

  // Calculate overall progress
  const totalLessons = await Lesson.countDocuments({
    module: { $in: course.modules }
  })

  const completedLessons = progressRecords.filter(p => p.completed).length
  const completionPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

  // Calculate module-wise progress
  const modules = await Module.find({ course: courseId }).populate('lessons')
  const moduleProgress = await Promise.all(
    modules.map(async (module) => {
      const moduleLessons = module.lessons || []
      const moduleProgressRecords = progressRecords.filter(p =>
        moduleLessons.some(lesson => {
          const pLessonId = p.lesson?._id ? p.lesson._id.toString() : p.lesson?.toString()
          return lesson._id.toString() === pLessonId
        })
      )

      const completed = moduleProgressRecords.filter(p => p.completed).length
      const total = moduleLessons.length
      const percentage = total > 0 ? (completed / total) * 100 : 0

      return {
        moduleId: module._id,
        moduleTitle: module.title,
        completedLessons: completed,
        totalLessons: total,
        completionPercentage: percentage
      }
    })
  )

  res.json({
    success: true,
    data: {
      courseId,
      courseTitle: course.title,
      totalLessons,
      completedLessons,
      completionPercentage,
      moduleProgress,
      lessonProgress: progressRecords
    }
  })
})

// Get user's overall learning statistics
const getUserProgressStats = asyncHandler(async (req, res) => {
  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const userCourses = await Course.find({ creator: req.user.id })
  const courseIds = userCourses.map(c => c._id)

  const progressStats = await UserProgress.aggregate([
    { $match: { user: req.user.id, course: { $in: courseIds } } },
    {
      $group: {
        _id: null,
        totalLessonsAccessed: { $sum: 1 },
        completedLessons: { $sum: { $cond: ['$completed', 1, 0] } },
        totalTimeSpent: { $sum: '$timeSpent' },
        averageQuizScore: { $avg: '$quizScore' }
      }
    }
  ])

  const stats = progressStats[0] || {
    totalLessonsAccessed: 0,
    completedLessons: 0,
    totalTimeSpent: 0,
    averageQuizScore: 0
  }

  // Calculate completion rate
  const totalLessonsInCourses = await Lesson.countDocuments({
    module: { $in: userCourses.flatMap(c => c.modules) }
  })

  stats.completionRate = totalLessonsInCourses > 0
    ? (stats.completedLessons / totalLessonsInCourses) * 100
    : 0

  res.json({ success: true, data: stats })
})

module.exports = {
  updateLessonProgress,
  getCourseProgress,
  getUserProgressStats
}
