const asyncHandler = require('../utils/asyncHandler')
const Course = require('../models/Course')
const Lesson = require('../models/Lesson')
const Module = require('../models/Module')

const pick = (obj, keys) => keys.reduce((acc, k) => { if (obj[k] !== undefined) acc[k] = obj[k]; return acc }, {})

const buildLessonSnippet = (lesson) => {
  // Prefer first paragraph/code text as snippet
  if (Array.isArray(lesson.content)) {
    for (const b of lesson.content) {
      if (b?.text && (b.type === 'paragraph' || b.type === 'code')) {
        return String(b.text).slice(0, 180)
      }
    }
  }
  if (Array.isArray(lesson.objectives) && lesson.objectives.length) {
    return String(lesson.objectives.join(' · ')).slice(0, 180)
  }
  return ''
}

// Enhanced search across courses, lessons, and modules
const search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim()
  const scope = (req.query.scope || 'all').toLowerCase()
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50)

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  if (!q || q.length < 2) {
    return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters' })
  }

  const searchRegex = new RegExp(q, 'i')
  const results = { courses: [], lessons: [], modules: [] }

  // Search courses
  if (scope === 'all' || scope === 'courses') {
    const courses = await Course.find({
      creator: req.user.id,
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { tags: searchRegex }
      ]
    })
    .select('title description tags createdAt')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()

    results.courses = courses.map(course => ({
      _id: course._id,
      title: course.title,
      description: course.description,
      tags: course.tags,
      createdAt: course.createdAt,
      type: 'course'
    }))
  }

  // Search lessons
  if (scope === 'all' || scope === 'lessons') {
    const lessons = await Lesson.find({
      $or: [
        { title: searchRegex },
        { objectives: searchRegex },
        { 'content.text': searchRegex },
        { 'content.question': searchRegex }
      ]
    })
    .populate({
      path: 'module',
      populate: { path: 'course' }
    })
    .select('title objectives content module isEnriched')
    .limit(limit)
    .lean()

    // Filter lessons that belong to user's courses
    results.lessons = lessons
      .filter(lesson => lesson.module?.course?.creator?.toString() === req.user.id)
      .map(lesson => ({
        _id: lesson._id,
        title: lesson.title,
        module: lesson.module._id,
        moduleTitle: lesson.module?.title,
        courseTitle: lesson.module?.course?.title,
        snippet: buildLessonSnippet(lesson),
        isEnriched: lesson.isEnriched,
        type: 'lesson'
      }))
  }

  // Search modules
  if (scope === 'all' || scope === 'modules') {
    const modules = await Module.find({
      title: searchRegex
    })
    .populate('course')
    .select('title course')
    .limit(limit)
    .lean()

    // Filter modules that belong to user's courses
    results.modules = modules
      .filter(module => module.course?.creator?.toString() === req.user.id)
      .map(module => ({
        _id: module._id,
        title: module.title,
        course: module.course._id,
        courseTitle: module.course?.title,
        type: 'module'
      }))
  }

  return res.json({
    success: true,
    data: {
      query: q,
      results,
      counts: {
        courses: results.courses.length,
        lessons: results.lessons.length,
        modules: results.modules.length,
        total: results.courses.length + results.lessons.length + results.modules.length
      }
    }
  })
})

// Get search suggestions
const getSearchSuggestions = asyncHandler(async (req, res) => {
  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  // Get popular tags from user's courses
  const popularTags = await Course.aggregate([
    { $match: { creator: req.user.id } },
    { $unwind: '$tags' },
    {
      $group: {
        _id: '$tags',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ])

  // Get recent course titles
  const recentCourses = await Course.find({ creator: req.user.id })
    .select('title')
    .sort({ createdAt: -1 })
    .limit(5)

  const suggestions = {
    popularTags: popularTags.map(tag => tag._id),
    recentTitles: recentCourses.map(course => course.title)
  }

  res.json({ success: true, data: suggestions })
})

module.exports = {
  search,
  getSearchSuggestions
}
