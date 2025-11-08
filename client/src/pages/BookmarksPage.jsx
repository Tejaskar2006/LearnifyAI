import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Clock, Trash2, ExternalLink } from 'lucide-react'
import { useBookmarks } from '../contexts/BookmarkContext'
import Spinner from '../components/ui/Spinner'

const BookmarksPage = () => {
  const { bookmarks, loading, loadBookmarks, removeBookmark } = useBookmarks()
  const [filter, setFilter] = useState('all') // all, courses, lessons

  useEffect(() => {
    loadBookmarks()
  }, [loadBookmarks])

  const handleRemoveBookmark = async (bookmarkId) => {
    if (window.confirm('Are you sure you want to remove this bookmark?')) {
      try {
        await removeBookmark(bookmarkId)
      } catch (error) {
        console.error('Failed to remove bookmark:', error)
      }
    }
  }

  const filteredBookmarks = bookmarks.filter(bookmark => {
    if (filter === 'all') return true
    return bookmark.itemType === filter.slice(0, -1) // remove 's' from 'courses'/'lessons'
  })

  const groupedBookmarks = filteredBookmarks.reduce((acc, bookmark) => {
    const type = bookmark.itemType + 's' // courses or lessons
    if (!acc[type]) acc[type] = []
    acc[type].push(bookmark)
    return acc
  }, {})

  if (loading && bookmarks.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label="Loading bookmarks" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-lg shadow-slate-950/50">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-500/15 text-3xl font-semibold text-primary-200">
            <BookOpen className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Bookmarks</p>
            <h1 className="text-3xl font-semibold text-white">Saved Items</h1>
            <p className="text-sm text-slate-300">Your collection of bookmarked courses and lessons for quick access.</p>
          </div>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1">
        {[
          { key: 'all', label: 'All', count: bookmarks.length },
          { key: 'courses', label: 'Courses', count: bookmarks.filter(b => b.itemType === 'course').length },
          { key: 'lessons', label: 'Lessons', count: bookmarks.filter(b => b.itemType === 'lesson').length }
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
              filter === key
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {/* Bookmarks Content */}
      {filteredBookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/10 bg-white/5 p-12 text-center text-slate-400">
          <BookOpen className="h-10 w-10" />
          <div>
            <p className="text-sm font-semibold text-white">
              {filter === 'all' ? 'No bookmarks yet' : `No bookmarked ${filter}`}
            </p>
            <p className="text-xs text-slate-400">
              {filter === 'all'
                ? 'Start bookmarking courses and lessons you want to revisit later.'
                : `Bookmark some ${filter} to see them here.`
              }
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Courses */}
          {groupedBookmarks.courses && groupedBookmarks.courses.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Bookmarked Courses</h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {groupedBookmarks.courses.map((bookmark) => (
                  <div key={bookmark._id} className="group relative">
                    <Link
                      to={`/courses/${bookmark.itemId}`}
                      className="flex h-full flex-col justify-between rounded-2xl border border-white/5 bg-white/10 p-6 text-white shadow-lg shadow-slate-950/40 transition hover:border-primary-500/40 hover:bg-primary-500/10"
                    >
                      <div className="space-y-3">
                        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary-200">
                          <Clock className="h-4 w-4" />
                          {new Date(bookmark.createdAt).toLocaleDateString()}
                        </p>
                        <h3 className="text-xl font-semibold text-white">{bookmark.title}</h3>
                        <p className="text-sm text-slate-200 line-clamp-3">{bookmark.description}</p>
                        {bookmark.tags && bookmark.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {bookmark.tags.slice(0, 3).map(tag => (
                              <span key={tag} className="text-xs bg-slate-700 px-2 py-1 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Link>

                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleRemoveBookmark(bookmark._id)
                      }}
                      className="absolute right-3 top-3 rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 opacity-0 transition-all hover:border-red-400 hover:bg-red-500/20 group-hover:opacity-100"
                      title="Remove bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Lessons */}
          {groupedBookmarks.lessons && groupedBookmarks.lessons.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Bookmarked Lessons</h2>
              <div className="space-y-4">
                {groupedBookmarks.lessons.map((bookmark) => (
                  <div key={bookmark._id} className="group relative">
                    <Link
                      to={`/lessons/${bookmark.itemId}`}
                      className="block rounded-2xl border border-white/5 bg-white/10 p-6 text-white shadow-lg shadow-slate-950/40 transition hover:border-primary-500/40 hover:bg-primary-500/10"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <p className="text-xs uppercase tracking-[0.3em] text-primary-200">
                              <Clock className="inline h-4 w-4 mr-1" />
                              {new Date(bookmark.createdAt).toLocaleDateString()}
                            </p>
                            {bookmark.courseTitle && (
                              <span className="text-xs text-slate-400">
                                {bookmark.courseTitle}
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold text-white">{bookmark.title}</h3>
                          {bookmark.description && (
                            <p className="text-sm text-slate-200 line-clamp-2">{bookmark.description}</p>
                          )}
                          {bookmark.moduleTitle && (
                            <p className="text-xs text-slate-400">Module: {bookmark.moduleTitle}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <ExternalLink className="h-4 w-4 text-slate-400" />
                        </div>
                      </div>
                    </Link>

                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleRemoveBookmark(bookmark._id)
                      }}
                      className="absolute right-3 top-3 rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 opacity-0 transition-all hover:border-red-400 hover:bg-red-500/20 group-hover:opacity-100"
                      title="Remove bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

export default BookmarksPage
