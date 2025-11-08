const mongoose = require('mongoose')

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    throw new Error('MONGO_URI is not set')
  }

  const MAX_ATTEMPTS = 8
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await mongoose.connect(mongoUri, {
        autoIndex: true
      })
      console.log('MongoDB connected')
      return
    } catch (error) {
      const waitMs = Math.min(1000 * attempt, 5000)
      console.error('MongoDB connection error', error?.message || error)
      if (attempt === MAX_ATTEMPTS) {
        process.exit(1)
      }
      await delay(waitMs)
    }
  }
}

module.exports = { connectDB }
