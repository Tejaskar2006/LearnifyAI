const asyncHandler = require('../utils/asyncHandler')
const Course = require('../models/Course')
const Module = require('../models/Module')
const Lesson = require('../models/Lesson')
const aiService = require('../services/aiService')
const youtubeService = require('../services/youtubeService')
// (models already imported above)

const generateCourse = asyncHandler(async (req, res) => {
  const { topic } = req.body

  if (!topic) {
    return res.status(400).json({ success: false, message: 'Topic is required' })
  }

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const coursePayload = await aiService.generateCourseOutline(topic)

  if (!coursePayload?.modules?.length) {
    return res.status(502).json({ success: false, message: 'Failed to generate course outline' })
  }

  const course = await Course.create({
    title: coursePayload.title,
    description: coursePayload.description,
    tags: coursePayload.tags,
    creator: req.user.id
  })

  // Enhanced limits for better course generation with improved prompts
  const MAX_MODULES = 4
  const MAX_LESSONS_PER_MODULE = 4

  let rateLimited = false

  const modules = []

  for (const [index, mod] of coursePayload.modules.slice(0, MAX_MODULES).entries()) {
    if (!mod.title) {
      throw new Error(`Module ${index + 1} is missing a title`)
    }

    const moduleDoc = await Module.create({
      title: mod.title,
      order: index,
      course: course._id
    })

    const lessonTitles = (Array.isArray(mod.lessons) ? mod.lessons : []).slice(0, MAX_LESSONS_PER_MODULE)

    const lessons = []

    for (const [lessonIndex, lessonTitle] of lessonTitles.entries()) {
      if (!lessonTitle) {
        throw new Error(`Lesson ${lessonIndex + 1} in module ${mod.title} is missing a title`)
      }

      try {
        const json = await aiService.generateLessonContent(coursePayload.title, mod.title, lessonTitle)

        if (!json?.content?.length) {
          throw new Error(`Lesson ${lessonTitle} returned no content`)
        }

        // Validate and enhance content blocks
        let content = Array.isArray(json.content) ? json.content : []
        content = content.filter(block => block && typeof block === 'object' && block.type)

        // Ensure we have at least one video block
        let videoIndex = content.findIndex((b) => b && b.type === 'video')
        if (videoIndex === -1) {
          content.push({ type: 'video', query: `${lessonTitle} tutorial` })
          videoIndex = content.length - 1
        }

        // Validate MCQ blocks have proper structure
        content = content.map(block => {
          if (block.type === 'mcq') {
            return {
              ...block,
              options: Array.isArray(block.options) ? block.options : [],
              answer: typeof block.answer === 'number' ? block.answer : 0,
              explanation: block.explanation || 'No explanation provided'
            }
          }
          return block
        })
        const videoBlock = content[videoIndex]

        try {
          const q = videoBlock.query || `${lessonTitle} tutorial`
          if (!videoBlock.url && q) {
            const vids = await youtubeService.searchVideos(q)
            if (Array.isArray(vids) && vids.length > 0 && vids[0]?.id) {
              videoBlock.url = `https://www.youtube.com/embed/${vids[0].id}`
            }
          }
        } catch (_) { }

        const lessonDoc = await Lesson.create({
          title: json.title || lessonTitle,
          objectives: json.objectives || [],
          content,
          module: moduleDoc._id
        })

        lessons.push(lessonDoc)
      } catch (err) {
        const msg = String(err?.message || '')
        // Graceful handling: treat any AI/provider error as partial generation
        rateLimited = /429|rate[- ]?limit|Quota exceeded/i.test(msg)

        // Create a more comprehensive placeholder lesson with educational structure
        try {
          const fallbackQuery = `${lessonTitle} fundamentals explained`
          let embedUrl
          try {
            const vids = await youtubeService.searchVideos(fallbackQuery)
            if (Array.isArray(vids) && vids.length > 0 && vids[0]?.id) {
              embedUrl = `https://www.youtube.com/embed/${vids[0].id}`
            }
          } catch (_) { }

          const placeholder = await Lesson.create({
            title: lessonTitle,
            objectives: [
              `Understand the core concepts of ${lessonTitle}`,
              `Identify key principles and applications`,
              `Apply basic knowledge to practical scenarios`
            ],
            content: [
              { type: 'heading', text: `Introduction to ${lessonTitle}` },
              { type: 'paragraph', text: `Welcome to the ${lessonTitle} lesson. This foundational topic is essential for understanding advanced concepts in ${moduleTitle}. While this is a placeholder lesson, it provides the basic framework for learning.` },
              { type: 'heading', text: 'Key Learning Objectives' },
              { type: 'paragraph', text: `By the end of this lesson, you should be able to: understand the fundamental principles, recognize common applications, and identify best practices. This knowledge forms the building blocks for more advanced topics.` },
              embedUrl
                ? { type: 'video', query: fallbackQuery, url: embedUrl }
                : { type: 'video', query: fallbackQuery },
              { type: 'heading', text: 'Practice Exercise' },
              { type: 'paragraph', text: 'Consider how the concepts covered in this introduction apply to real-world scenarios. Try to identify at least three practical applications of what you\'ve learned.' },
              { type: 'mcq', question: `What is the primary focus of the ${lessonTitle} lesson?`, options: ['Advanced techniques', 'Foundational concepts', 'Practical applications', 'Theoretical principles'], answer: 1, explanation: 'This lesson focuses on building foundational understanding before moving to advanced topics.' }
            ],
            module: moduleDoc._id
          })

          lessons.push(placeholder)
        } catch (_) { }

        // Continue with remaining lessons to maximize successful generations
        continue
      }
    }

    moduleDoc.lessons = lessons.map((lesson) => lesson._id)
    await moduleDoc.save()

    modules.push(moduleDoc)

    if (rateLimited) break
  }

  course.modules = modules.map((mod) => mod._id)
  await course.save()

  const populated = await Course.findById(course._id)
    .populate({
      path: 'modules',
      populate: { path: 'lessons' }
    })

  const responseBody = { success: true, data: populated }
  if (rateLimited) {
    responseBody.warning = 'Partial course generated due to provider rate limits. Please try again later to complete remaining lessons.'
  }

  res.status(201).json(responseBody)
})

const regenerateLesson = asyncHandler(async (req, res) => {
  const { id } = req.params

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const lesson = await Lesson.findById(id)
  if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' })

  const moduleDoc = await Module.findById(lesson.module)
  if (!moduleDoc) return res.status(404).json({ success: false, message: 'Module not found' })

  const courseDoc = await Course.findById(moduleDoc.course)

  const courseTitle = courseDoc?.title || ''
  const moduleTitle = moduleDoc.title || ''
  const lessonTitle = lesson.title || ''

  const json = await aiService.generateLessonContent(courseTitle, moduleTitle, lessonTitle)

  if (!json?.content?.length) {
    return res.status(502).json({ success: false, message: 'Failed to generate lesson content' })
  }

  // Validate and enhance content blocks for regeneration
  let content = Array.isArray(json.content) ? json.content : []
  content = content.filter(block => block && typeof block === 'object' && block.type)

  // Ensure we have at least one video block
  let videoIndex = content.findIndex((b) => b && b.type === 'video')
  if (videoIndex === -1) {
    content.push({ type: 'video', query: `${lessonTitle} tutorial` })
    videoIndex = content.length - 1
  }

  // Validate MCQ blocks have proper structure
  content = content.map(block => {
    if (block.type === 'mcq') {
      return {
        ...block,
        options: Array.isArray(block.options) ? block.options : [],
        answer: typeof block.answer === 'number' ? block.answer : 0,
        explanation: block.explanation || 'No explanation provided'
      }
    }
    return block
  })

  const videoBlock = content[videoIndex]
  try {
    const q = videoBlock.query || `${lessonTitle} tutorial`
    if (!videoBlock.url && q) {
      const vids = await youtubeService.searchVideos(q)
      if (Array.isArray(vids) && vids.length > 0 && vids[0]?.id) {
        videoBlock.url = `https://www.youtube.com/embed/${vids[0].id}`
      }
    }
  } catch (_) { }

  lesson.title = json.title || lesson.title
  lesson.objectives = json.objectives || lesson.objectives || []
  lesson.content = content
  lesson.isEnriched = true
  await lesson.save()

  return res.json({ success: true, data: lesson })
})

const getCourseGenerationStats = asyncHandler(async (req, res) => {
  const { courseId } = req.params

  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' })
  }

  const course = await Course.findOne({ _id: courseId, creator: req.user.id })
    .populate({
      path: 'modules',
      populate: { path: 'lessons' }
    })

  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found' })
  }

  // Calculate statistics
  const stats = {
    courseId: course._id,
    title: course.title,
    totalModules: course.modules?.length || 0,
    totalLessons: course.modules?.reduce((sum, mod) => sum + (mod.lessons?.length || 0), 0) || 0,
    enrichedLessons: course.modules?.reduce((sum, mod) =>
      sum + (mod.lessons?.filter(lesson => lesson.isEnriched)?.length || 0), 0) || 0,
    placeholderLessons: course.modules?.reduce((sum, mod) =>
      sum + (mod.lessons?.filter(lesson => !lesson.isEnriched)?.length || 0), 0) || 0,
    totalContentBlocks: course.modules?.reduce((sum, mod) =>
      sum + (mod.lessons?.reduce((lessonSum, lesson) => lessonSum + (lesson.content?.length || 0), 0) || 0), 0) || 0,
    contentTypes: {}
  }

  // Count content types
  course.modules?.forEach(mod => {
    mod.lessons?.forEach(lesson => {
      lesson.content?.forEach(block => {
        stats.contentTypes[block.type] = (stats.contentTypes[block.type] || 0) + 1
      })
    })
  })

  res.json({ success: true, data: stats })
})

module.exports = {
  generateCourse,
  regenerateLesson,
  getCourseGenerationStats
}
