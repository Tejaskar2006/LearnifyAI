import { useState } from 'react'
import PropTypes from 'prop-types'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useBookmarks } from '../../contexts/BookmarkContext'
import { cn } from '../../utils/cn'

const BookmarkButton = ({
  itemType,
  itemId,
  itemData = {},
  size = 'md',
  variant = 'ghost',
  className,
  showText = false,
  onToggle,
  ...props
}) => {
  const { toggleBookmark, isBookmarked, loading } = useBookmarks()
  const [localLoading, setLocalLoading] = useState(false)

  const bookmarked = isBookmarked(itemType, itemId)
  const isLoading = loading || localLoading

  const handleToggle = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    try {
      setLocalLoading(true)
      const result = await toggleBookmark(itemType, itemId, itemData)

      if (onToggle) {
        onToggle(result.bookmarked)
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error)
    } finally {
      setLocalLoading(false)
    }
  }

  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
    xl: 'h-6 w-6'
  }

  const variantClasses = {
    ghost: cn(
      'text-slate-400 hover:text-primary-400 hover:bg-primary-500/10',
      bookmarked && 'text-primary-400 bg-primary-500/10'
    ),
    solid: cn(
      'text-white bg-primary-500 hover:bg-primary-600',
      bookmarked && 'bg-emerald-500 hover:bg-emerald-600'
    ),
    outline: cn(
      'border border-slate-300 text-slate-600 hover:border-primary-400 hover:text-primary-400',
      bookmarked && 'border-primary-400 text-primary-400 bg-primary-50'
    )
  }

  const Icon = bookmarked ? BookmarkCheck : Bookmark

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      className={cn(
        'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        className
      )}
      title={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
      {...props}
    >
      <Icon className={sizeClasses[size]} />
      {showText && (
        <span className="hidden sm:inline">
          {bookmarked ? 'Bookmarked' : 'Bookmark'}
        </span>
      )}
    </button>
  )
}

BookmarkButton.propTypes = {
  itemType: PropTypes.oneOf(['course', 'lesson']).isRequired,
  itemId: PropTypes.string.isRequired,
  itemData: PropTypes.object,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  variant: PropTypes.oneOf(['ghost', 'solid', 'outline']),
  className: PropTypes.string,
  showText: PropTypes.bool,
  onToggle: PropTypes.func
}

export default BookmarkButton
