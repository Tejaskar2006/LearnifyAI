const mongoose = require('mongoose')

const bookmarkSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  itemType: { type: String, enum: ['course', 'lesson'], required: true },
  itemId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Can reference Course or Lesson
  title: { type: String, required: true }, // Cached title for quick access
  description: { type: String }, // Cached description
  tags: [{ type: String }], // Cached tags for search
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, // Reference to parent course if it's a lesson
  module: { type: mongoose.Schema.Types.ObjectId, ref: 'Module' }, // Reference to parent module if it's a lesson
  createdAt: { type: Date, default: Date.now }
})

// Compound index to ensure one bookmark per user-item combination
bookmarkSchema.index({ user: 1, itemType: 1, itemId: 1 }, { unique: true })

// Index for user's bookmarks sorted by creation date
bookmarkSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Bookmark', bookmarkSchema)
