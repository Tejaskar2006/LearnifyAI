const mongoose = require('mongoose')

const lessonBlockSchema = new mongoose.Schema({
  type: { type: String, required: true },
  text: { type: String },
  language: { type: String },
  query: { type: String },
  url: { type: String },
  question: { type: String },
  options: [{ type: String }],
  answer: { type: Number },
  explanation: { type: String }
}, { _id: false })

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  objectives: [{ type: String }],
  content: { type: [lessonBlockSchema], default: [] },
  isEnriched: { type: Boolean, default: false },
  module: { type: mongoose.Schema.Types.ObjectId, ref: 'Module' }
}, { timestamps: true })

// Text index for global search
lessonSchema.index({
  title: 'text',
  objectives: 'text',
  'content.text': 'text',
  'content.query': 'text'
})

module.exports = mongoose.model('Lesson', lessonSchema)
