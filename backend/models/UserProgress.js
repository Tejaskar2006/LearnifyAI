const mongoose = require('mongoose')

const userProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  completed: { type: Boolean, default: false },
  timeSpent: { type: Number, default: 0 }, // in seconds
  lastAccessed: { type: Date, default: Date.now },
  quizScore: { type: Number, min: 0, max: 100 } // percentage score if applicable
}, { timestamps: true })

// Compound index to ensure one progress record per user-lesson combination
userProgressSchema.index({ user: 1, lesson: 1 }, { unique: true })

module.exports = mongoose.model('UserProgress', userProgressSchema)
