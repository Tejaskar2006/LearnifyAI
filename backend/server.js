require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')

const { connectDB } = require('./config/db')
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler')

const courseRoutes = require('./routes/courseRoutes')
const generationRoutes = require('./routes/generationRoutes')
const lessonRoutes = require('./routes/lessonRoutes')
const authRoutes = require('./routes/authRoutes')
const youtubeRoutes = require('./routes/youtubeRoutes')
const progressRoutes = require('./routes/progressRoutes')
const bookmarkRoutes = require('./routes/bookmarkRoutes')
const searchRoutes = require('./routes/searchRoutes')

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/generate', generationRoutes)
app.use('/api/lessons', lessonRoutes)
app.use('/api/youtube', youtubeRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/bookmarks', bookmarkRoutes)
app.use('/api/search', searchRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

startServer()

module.exports = app
