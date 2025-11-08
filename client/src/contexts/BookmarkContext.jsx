import { createContext, useContext, useState, useCallback } from 'react'
import apiClient from '../services/apiClient'

const BookmarkContext = createContext()

export const useBookmarks = () => {
  const context = useContext(BookmarkContext)
  if (!context) {
    throw new Error('useBookmarks must be used within a BookmarkProvider')
  }
  return context
}

export const BookmarkProvider = ({ children }) => {
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(false)

  // Toggle bookmark (add/remove)
  const toggleBookmark = useCallback(async (itemType, itemId, itemData = {}) => {
    try {
      setLoading(true)
      const response = await apiClient.post('/bookmarks/toggle', {
        itemType,
        itemId,
        ...itemData
      })

      if (response.data.success) {
        const { bookmarked } = response.data.data

        if (bookmarked) {
          // Add to bookmarks
          setBookmarks(prev => [response.data.data.bookmark, ...prev])
        } else {
          // Remove from bookmarks
          setBookmarks(prev => prev.filter(b => !(b.itemType === itemType && b.itemId === itemId)))
        }

        return { bookmarked }
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  // Load user's bookmarks
  const loadBookmarks = useCallback(async (type = null, limit = 50, offset = 0) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ limit, offset })
      if (type) params.append('type', type)

      const response = await apiClient.get(`/bookmarks?${params}`)

      if (response.data.success) {
        const newBookmarks = response.data.data.bookmarks
        if (offset === 0) {
          setBookmarks(newBookmarks)
        } else {
          setBookmarks(prev => [...prev, ...newBookmarks])
        }
        return response.data.data
      }
    } catch (error) {
      console.error('Failed to load bookmarks:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  // Check if item is bookmarked
  const isBookmarked = useCallback((itemType, itemId) => {
    return bookmarks.some(bookmark =>
      bookmark.itemType === itemType && bookmark.itemId === itemId
    )
  }, [bookmarks])

  // Get bookmark for item
  const getBookmark = useCallback((itemType, itemId) => {
    return bookmarks.find(bookmark =>
      bookmark.itemType === itemType && bookmark.itemId === itemId
    ) || null
  }, [bookmarks])

  // Remove bookmark
  const removeBookmark = useCallback(async (bookmarkId) => {
    try {
      setLoading(true)
      await apiClient.delete(`/bookmarks/${bookmarkId}`)

      setBookmarks(prev => prev.filter(b => b._id !== bookmarkId))
    } catch (error) {
      console.error('Failed to remove bookmark:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  // Get bookmarks by type
  const getBookmarksByType = useCallback((type) => {
    return bookmarks.filter(bookmark => bookmark.itemType === type)
  }, [bookmarks])

  // Clear bookmarks (useful for logout)
  const clearBookmarks = useCallback(() => {
    setBookmarks([])
  }, [])

  const value = {
    bookmarks,
    loading,
    toggleBookmark,
    loadBookmarks,
    isBookmarked,
    getBookmark,
    removeBookmark,
    getBookmarksByType,
    clearBookmarks
  }

  return (
    <BookmarkContext.Provider value={value}>
      {children}
    </BookmarkContext.Provider>
  )
}
