const express = require('express')
const requireAuth = require('../middlewares/auth')
const { search, getSearchSuggestions } = require('../controllers/searchController')

const router = express.Router()

// Search across content
router.get('/', requireAuth, search)

// Get search suggestions
router.get('/suggestions', requireAuth, getSearchSuggestions)

module.exports = router
