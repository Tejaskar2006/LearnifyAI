const mongoose = require('mongoose')

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  order: { type: Number, default: 0 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }]
}, { timestamps: true })

// Text index for global search
moduleSchema.index({ title: 'text' })

module.exports = mongoose.model('Module', moduleSchema)
