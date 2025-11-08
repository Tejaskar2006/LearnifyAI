const mongoose = require('mongoose')

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  creator: { type: String, required: true },
  tags: [{ type: String, trim: true }],
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],
  isPublished: { type: Boolean, default: false }
}, { timestamps: true })

module.exports = mongoose.model('Course', courseSchema)
