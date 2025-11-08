const express = require('express')
const { searchVideos } = require('../controllers/youtubeController')

const router = express.Router()

router.get('/', searchVideos)

module.exports = router
