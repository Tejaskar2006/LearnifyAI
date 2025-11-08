const express = require('express')
const requireAuth = require('../middlewares/auth')
const {
  toggleBookmark,
  getUserBookmarks,
  checkBookmarkStatus,
  deleteBookmark
} = require('../controllers/bookmarkController')

const router = express.Router()

// Toggle bookmark (add/remove)
router.post('/toggle', requireAuth, toggleBookmark)

// Get user's bookmarks
router.get('/', requireAuth, getUserBookmarks)

// Check if item is bookmarked
router.get('/status/:itemType/:itemId', requireAuth, checkBookmarkStatus)

// Delete bookmark
router.delete('/:id', requireAuth, deleteBookmark)

module.exports = router
