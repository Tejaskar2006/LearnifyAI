const config = require('../config/appConfig')
const { buildCoursePrompt, buildLessonPrompt } = require('./promptService')

const GEMINI_DEFAULT_MODEL = 'gemini-2.5-flash'

const normalizeGeminiModel = (candidate) => {
  if (!candidate) return GEMINI_DEFAULT_MODEL
  const trimmed = candidate.trim().toLowerCase()
  return trimmed || GEMINI_DEFAULT_MODEL
}

const expandGeminiCandidates = (names) => {
  // Keep a concise set of supported candidates (avoid '-latest' which 404s on v1beta)
  const seen = new Set()
  const list = []
  for (const name of names) {
    if (!name) continue
    const v = normalizeGeminiModel(name)
    if (!seen.has(v)) {
      seen.add(v)
      list.push(v)
    }
  }
  return list
}

let openAIClient
let geminiClient

const ensureOpenAI = () => {
  if (!openAIClient) {
    const { OpenAI } = require('openai')
    openAIClient = new OpenAI({ apiKey: config.ai.openAIKey })
  }
  return openAIClient
}

const ensureGemini = () => {
  if (!geminiClient) {
    const { GoogleGenerativeAI } = require('@google/generative-ai')
    geminiClient = new GoogleGenerativeAI(config.ai.geminiKey)
  }
  return geminiClient
}

const parseJson = (raw, context) => {
  try {
    const trimmed = raw.trim()
    const jsonStart = trimmed.indexOf('{')
    const jsonEnd = trimmed.lastIndexOf('}')
    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error('Missing JSON object delimiters')
    }
    const candidate = trimmed.slice(jsonStart, jsonEnd + 1)
    return JSON.parse(candidate)
  } catch (error) {
    throw new Error(`${context}: unable to parse JSON response (${error.message})`)
  }
}

// Normalize a single lesson content block into the canonical shape expected by the app
const normalizeBlock = (raw) => {
  if (!raw || typeof raw !== 'object') return null

  const blk = { ...raw }
  // Normalize type
  const t = String(blk.type || '').toLowerCase().trim()
  const typeMap = {
    h: 'heading',
    heading: 'heading',
    title: 'heading',
    p: 'paragraph',
    paragraph: 'paragraph',
    text: 'paragraph',
    code: 'code',
    video: 'video',
    mcq: 'mcq',
    multiplechoice: 'mcq',
    list: 'list',
    bullets: 'bullets',
    steps: 'steps',
    quote: 'quote',
    summary: 'summary'
  }

  const type = typeMap[t] || t || 'paragraph'

  // Prefer block.text but accept other common keys
  let text = blk.text || blk.content || blk.body || blk.description || ''
  if (Array.isArray(text)) {
    text = text.join('\n')
  }

  // For video blocks, prefer query/title/url fields
  if (type === 'video') {
    const query = blk.query || blk.q || blk.title || text || ''
    const url = blk.url || blk.src || blk.embed || ''
    return {
      type: 'video',
      query: String(query).trim(),
      title: blk.title || '',
      url: url || undefined
    }
  }

  // For MCQ blocks, make sure options and answer are well shaped
  if (type === 'mcq') {
    const options = Array.isArray(blk.options) ? blk.options.map(String) : (Array.isArray(blk.choices) ? blk.choices.map(String) : [])
    const answer = Number.isFinite(Number(blk.answer)) ? Number(blk.answer) : (Number.isFinite(Number(blk.correct)) ? Number(blk.correct) : 0)
    const question = blk.question || blk.prompt || text || ''
    const explanation = blk.explanation || blk.explain || blk.explanations || ''
    return {
      type: 'mcq',
      question: String(question).trim(),
      options,
      answer: Number.isNaN(answer) ? 0 : answer,
      explanation: String(explanation || '').trim()
    }
  }

  // Code blocks: language + text
  if (type === 'code') {
    const language = blk.language || blk.lang || ''
    return {
      type: 'code',
      language: String(language).trim(),
      text: String(text || '').trim()
    }
  }

  // Lists and generic text blocks
  if (type === 'list' || type === 'bullets' || type === 'steps') {
    const items = Array.isArray(blk.items) ? blk.items.map(String) : (String(text || '').split(/\n|\r\n|\r|\t|\u2022/).map(s => s.trim()).filter(Boolean))
    return {
      type,
      items
    }
  }

  // Default: paragraph/heading/summary/quote
  return {
    type,
    text: String(text || '').trim()
  }
}
const callOpenAI = async (prompt) => {
  if (!config.ai.openAIKey) {
    throw new Error('OpenAI API key is not configured')
  }
  const client = ensureOpenAI()
  const model = config.ai.openAIModel || 'gpt-4o-mini'
  const response = await client.responses.create({
    model,
    input: prompt,
    max_output_tokens: 1024
  })
  const text = response.output
    ?.flatMap((item) => item?.content || [])
    .map((chunk) => chunk?.text || '')
    .join('')
    .trim()

  if (!text) {
    throw new Error('OpenAI returned an empty response')
  }

  return text
}

const callGemini = async (prompt) => {
  if (!config.ai.geminiKey) {
    throw new Error('Gemini API key is not configured')
  }
  const client = ensureGemini()
  const modelName = normalizeGeminiModel(config.ai.geminiModel || 'gemini-2.5-flash')

  // Prefer a small, supported set to reduce wasted attempts and errors
  const candidates = expandGeminiCandidates([
    modelName,
    GEMINI_DEFAULT_MODEL,
    'gemini-2.0-flash'
  ])

  const errors = []

  for (const candidate of candidates) {
    try {
      const model = client.getGenerativeModel({ model: candidate })
      const result = await model.generateContent(prompt)
      const text = result.response.text().trim()
      if (text) {
        return text
      }
      errors.push(`Empty response for model ${candidate}`)
    } catch (err) {
      errors.push(`Model ${candidate} failed: ${err.message}`)
      // Continue to next candidate on 404/unsupported errors
      continue
    }
  }

  throw new Error(`Gemini generation failed. Tried models: ${candidates.join(', ')}. Errors: ${errors.join(' | ')}`)
}

const callProvider = async (prompt, context) => {
  const provider = (config.ai.provider || '').toLowerCase()

  switch (provider) {
    case 'openai':
      return parseJson(await callOpenAI(prompt), context)
    case 'gemini':
      return parseJson(await callGemini(prompt), context)
    default:
      throw new Error('Unsupported AI provider configured')
  }
}

const generateCourseOutline = async (topic) => {
  if (!topic) {
    throw new Error('Topic is required')
  }

  const prompt = buildCoursePrompt(topic)
  const result = await callProvider(prompt, 'Course generation')

  if (!Array.isArray(result.modules) || result.modules.length === 0) {
    throw new Error('Course generation returned no modules')
  }

  result.modules = result.modules.map((mod) => ({
    title: mod.title,
    lessons: Array.isArray(mod.lessons) ? mod.lessons : []
  }))

  return result
}

const generateLessonContent = async (courseTitle, moduleTitle, lessonTitle) => {
  if (!courseTitle || !moduleTitle || !lessonTitle) {
    throw new Error('Course, module, and lesson titles are required')
  }

  const prompt = buildLessonPrompt(courseTitle, moduleTitle, lessonTitle)
  const result = await callProvider(prompt, 'Lesson generation')

  if (!result || typeof result !== 'object') {
    throw new Error('Lesson generation returned invalid result')
  }

  // Normalize title
  const title = result.title || lessonTitle

  // Normalize objectives to array of strings
  const objectives = Array.isArray(result.objectives)
    ? result.objectives.map((o) => (o == null ? '' : String(o).trim())).filter(Boolean)
    : []

  // Normalize and coerce content blocks into canonical shapes the frontend expects
  const rawContent = Array.isArray(result.content) ? result.content : []
  const content = rawContent
    .map((b) => normalizeBlock(b))
    .filter((b) => b !== null)

  if (!Array.isArray(content) || content.length === 0) {
    throw new Error('Lesson generation returned no content blocks')
  }

  return {
    title,
    objectives,
    content
  }
}

module.exports = {
  generateCourseOutline,
  generateLessonContent
}
