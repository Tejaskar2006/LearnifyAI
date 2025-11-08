const asyncHandler = require('../utils/asyncHandler')
const youtubeService = require('../services/youtubeService')

const searchVideos = asyncHandler(async (req, res) => {
  const { query } = req.query

  if (!query) {
    return res.status(400).json({ success: false, message: 'Query is required' })
  }

  try {
    const videos = await youtubeService.searchVideos(query)
    return res.json({ success: true, data: videos })
  } catch (err) {
    // Hide provider errors (e.g., 401/403/429) from the client
    return res.json({ success: true, data: [] })
  }
})

module.exports = {
  searchVideos
}
