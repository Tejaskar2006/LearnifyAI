const asyncHandler = require('../utils/asyncHandler')
const Bookmark = require('../models/Bookmark')
const Course = require('../models/Course')
const Lesson = require('../models/Lesson')
const Module = require('../models/Module')

// Add or remove bookmark
const toggleBookmark = asyncHandler(async (req, res) => {
  const { itemType, itemId } = req.body

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  if (!['course', 'lesson'].includes(itemType)) {
    return res.status(400).json({ success: false, message: 'Invalid item type' })
  }

  // Check if bookmark already exists
  const existingBookmark = await Bookmark.findOne({
    user: req.user.id,
    itemType,
    itemId
  })

  if (existingBookmark) {
    // Remove bookmark
    await Bookmark.findByIdAndDelete(existingBookmark._id)
    return res.json({ success: true, data: { bookmarked: false } })
  }

  // Create new bookmark
  let bookmarkData = {
    user: req.user.id,
    itemType,
    itemId
  }

  if (itemType === 'course') {
    const course = await Course.findById(itemId)
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' })
    }

    // Verify user owns the course
    if (course.creator.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    bookmarkData.title = course.title
    bookmarkData.description = course.description
    bookmarkData.tags = course.tags
  } else if (itemType === 'lesson') {
    const lesson = await Lesson.findById(itemId).populate('module')
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' })
    }

    const course = await Course.findById(lesson.module.course)
    // Verify user owns the course
    if (course.creator.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    bookmarkData.title = lesson.title
    bookmarkData.description = lesson.objectives?.join(' ') || 'Lesson content'
    bookmarkData.course = lesson.module.course
    bookmarkData.module = lesson.module._id
  }

  const bookmark = await Bookmark.create(bookmarkData)
  await bookmark.populate(['course', 'module'])

  res.json({ success: true, data: { bookmarked: true, bookmark } })
})

// Get user's bookmarks
const getUserBookmarks = asyncHandler(async (req, res) => {
  const { type, limit = 50, offset = 0 } = req.query

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const query = { user: req.user.id }
  if (type && ['course', 'lesson'].includes(type)) {
    query.itemType = type
  }

  const bookmarks = await Bookmark.find(query)
    .populate('course')
    .populate('module')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset))

  const total = await Bookmark.countDocuments(query)

  res.json({
    success: true,
    data: {
      bookmarks,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: total > parseInt(offset) + parseInt(limit)
      }
    }
  })
})

// Check if item is bookmarked
const checkBookmarkStatus = asyncHandler(async (req, res) => {
  const { itemType, itemId } = req.params

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  if (!['course', 'lesson'].includes(itemType)) {
    return res.status(400).json({ success: false, message: 'Invalid item type' })
  }

  const bookmark = await Bookmark.findOne({
    user: req.user.id,
    itemType,
    itemId
  })

  res.json({
    success: true,
    data: {
      bookmarked: !!bookmark,
      bookmark
    }
  })
})

// Delete bookmark
const deleteBookmark = asyncHandler(async (req, res) => {
  const { id } = req.params

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const bookmark = await Bookmark.findOneAndDelete({
    _id: id,
    user: req.user.id
  })

  if (!bookmark) {
    return res.status(404).json({ success: false, message: 'Bookmark not found' })
  }

  res.json({ success: true, message: 'Bookmark removed' })
})

module.exports = {
  toggleBookmark,
  getUserBookmarks,
  checkBookmarkStatus,
  deleteBookmark
}
