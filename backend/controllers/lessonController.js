const asyncHandler = require('../utils/asyncHandler')
const Lesson = require('../models/Lesson')
const Module = require('../models/Module')
const youtubeService = require('../services/youtubeService')

const getLessonById = asyncHandler(async (req, res) => {
  const { id } = req.params
  const lesson = await Lesson.findById(id)

  if (!lesson) {
    return res.status(404).json({ success: false, message: 'Lesson not found' })
  }

  const obj = lesson.toObject()

  if (obj.module) {
    try {
      const moduleDoc = await Module.findById(obj.module).populate('course').lean()
      if (moduleDoc?.course) {
        obj.courseId = moduleDoc.course._id ? moduleDoc.course._id.toString() : moduleDoc.course.toString()
        const course = moduleDoc.course
        const userId = req.user?.id
        // If course is not published, only creator can access its lessons
        if (course.isPublished === false && (!userId || course.creator !== userId)) {
          return res.status(403).json({ success: false, message: 'Forbidden' })
        }
      }
    } catch (err) { /* ignore module lookup errors */ }
  }
  if (Array.isArray(obj.content)) {
    // Limit checks to avoid excessive external calls on large lessons
    let checked = 0
    const MAX_CHECKS = 4
    for (const block of obj.content) {
      if (!block || block.type !== 'video') continue
      if (checked >= MAX_CHECKS) break

      const ensureEmbeddable = async () => {
        // If URL exists, validate and replace if not embeddable
        if (block.url) {
          // Extract video ID from common embed/watch formats
          const m = String(block.url).match(/(?:embed\/|v=)([A-Za-z0-9_-]{6,})/)
          const id = m ? m[1] : null
          if (id) {
            const ok = await youtubeService.isEmbeddable(id)
            if (ok) return
          }
          // If invalid or unknown, fall through to search
        }

        const q = block.query || obj.title
        try {
          const vids = await youtubeService.searchVideos(q)
          if (Array.isArray(vids) && vids.length > 0) {
            for (const v of vids) {
              if (v?.id) {
                block.url = `https://www.youtube.com/embed/${v.id}?rel=0&modestbranding=1`
                break
              }
            }
          }
        } catch (_) { /* ignore */ }
      }

      // eslint-disable-next-line no-await-in-loop
      await ensureEmbeddable()
      checked += 1
    }
  }

  // Strip MCQ correct answers (and detailed explanations) from the response
  if (Array.isArray(obj.content)) {
    obj.content = obj.content.map((b) => {
      if (b && b.type === 'mcq') {
        const { question, options } = b
        return {
          type: 'mcq',
          question,
          options: Array.isArray(options) ? options : []
          // intentionally omitting: answer, explanation
        }
      }
      return b
    })
  }

  res.json({ success: true, data: obj })
})

const updateLesson = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { content, objectives } = req.body

  const lesson = await Lesson.findByIdAndUpdate(id, {
    $set: { content, objectives }
  }, { new: true })

  if (!lesson) {
    return res.status(404).json({ success: false, message: 'Lesson not found' })
  }

  res.json({ success: true, data: lesson })
})

// Set/replace the YouTube video for a specific video block in a lesson
const chooseLessonVideo = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { blockIndex, videoId, query } = req.body || {}

  if (!Number.isInteger(blockIndex) || blockIndex < 0) {
    return res.status(400).json({ success: false, message: 'blockIndex is required' })
  }
  if (!videoId || typeof videoId !== 'string') {
    return res.status(400).json({ success: false, message: 'videoId is required' })
  }

  const lesson = await Lesson.findById(id)
  if (!lesson) {
    return res.status(404).json({ success: false, message: 'Lesson not found' })
  }
  if (!Array.isArray(lesson.content) || !lesson.content[blockIndex]) {
    return res.status(400).json({ success: false, message: 'Invalid blockIndex' })
  }
  const block = lesson.content[blockIndex]
  if (block.type !== 'video') {
    return res.status(400).json({ success: false, message: 'Target block is not a video block' })
  }

  // Ensure chosen video is embeddable
  const ok = await youtubeService.isEmbeddable(videoId)
  if (!ok) {
    return res.status(400).json({ success: false, message: 'Chosen video is not embeddable' })
  }

  block.url = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`
  if (query && !block.query) block.query = query

  await lesson.save()
  return res.json({ success: true, data: { blockIndex, url: block.url } })
})

// Server-side check for MCQ answers without exposing the correct answer to the client
const checkMcqAnswer = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { index, selected } = req.body || {}

  if (!Number.isInteger(index) || index < 0) {
    return res.status(400).json({ success: false, message: 'index is required' })
  }
  if (!Number.isInteger(selected) || selected < 0) {
    return res.status(400).json({ success: false, message: 'selected is required' })
  }

  const lesson = await Lesson.findById(id)
  if (!lesson) {
    return res.status(404).json({ success: false, message: 'Lesson not found' })
  }
  if (!Array.isArray(lesson.content) || !lesson.content[index]) {
    return res.status(400).json({ success: false, message: 'Invalid MCQ index' })
  }

  const block = lesson.content[index]
  if (block.type !== 'mcq') {
    return res.status(400).json({ success: false, message: 'Target block is not an MCQ' })
  }

  const correct = Number(block.answer) === Number(selected)
  const explanation = block.explanation || ''

  return res.json({ success: true, data: { correct, explanation } })
})

module.exports = {
  getLessonById,
  updateLesson,
  chooseLessonVideo,
  checkMcqAnswer
}
