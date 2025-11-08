import { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { Search, X, Clock, Tag } from 'lucide-react'
import searchService from '../../services/searchService'
import { cn } from '../../utils/cn'

const SearchComponent = ({
  onResults,
  onSearch,
  placeholder = 'Search courses, lessons...',
  className,
  showSuggestions = true,
  autoFocus = false,
  ...props
}) => {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState({})
  const [isSearching, setIsSearching] = useState(false)
  const [showSuggestionsDropdown, setShowSuggestionsDropdown] = useState(false)
  const searchInputRef = useRef(null)
  const suggestionsRef = useRef(null)

  // Load search suggestions on mount
  useEffect(() => {
    const loadSuggestions = async () => {
      try {
        const response = await searchService.getSuggestions()
        if (response.success) {
          setSuggestions(response.data)
        }
      } catch (error) {
        console.error('Failed to load search suggestions:', error)
      }
    }

    if (showSuggestions) {
      loadSuggestions()
    }
  }, [showSuggestions])

  // Handle search
  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) return

    try {
      setIsSearching(true)
      setShowSuggestionsDropdown(false)

      const response = await searchService.search(searchQuery.trim())
      if (response.success) {
        if (onResults) {
          onResults(response.data)
        }
        if (onSearch) {
          onSearch(searchQuery.trim(), response.data)
        }
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setIsSearching(false)
    }
  }

  // Handle input change
  const handleInputChange = (e) => {
    const value = e.target.value
    setQuery(value)
    setShowSuggestionsDropdown(value.length > 0 && showSuggestions)
  }

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    } else if (e.key === 'Escape') {
      setShowSuggestionsDropdown(false)
      searchInputRef.current?.blur()
    }
  }

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion)
    setShowSuggestionsDropdown(false)
    handleSearch(suggestion)
  }

  // Clear search
  const handleClear = () => {
    setQuery('')
    setShowSuggestionsDropdown(false)
    if (onResults) {
      onResults(null)
    }
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target)
      ) {
        setShowSuggestionsDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('relative w-full', className)} {...props}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400" />
        </div>

        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyPress}
          onFocus={() => query && showSuggestions && setShowSuggestionsDropdown(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-slate-900 placeholder-slate-500"
          autoFocus={autoFocus}
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
          </button>
        )}

        {isSearching && (
          <div className="absolute inset-y-0 right-8 flex items-center">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-200 border-t-primary-500"></div>
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestionsDropdown && showSuggestions && (
        <div
          ref={suggestionsRef}
          className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto"
        >
          {/* Popular Tags */}
          {suggestions.popularTags && suggestions.popularTags.length > 0 && (
            <div className="p-2">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                Popular Tags
              </div>
              <div className="flex flex-wrap gap-1">
                {suggestions.popularTags.slice(0, 6).map((tag, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(tag)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors"
                  >
                    <Tag className="h-3 w-3" />
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recent Searches */}
          {suggestions.recentTitles && suggestions.recentTitles.length > 0 && (
            <div className="p-2 border-t border-slate-100">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                Recent Courses
              </div>
              <div className="space-y-1">
                {suggestions.recentTitles.slice(0, 3).map((title, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(title)}
                    className="w-full text-left px-2 py-1 text-sm text-slate-700 hover:bg-slate-50 rounded flex items-center gap-2 transition-colors"
                  >
                    <Clock className="h-3 w-3 text-slate-400" />
                    <span className="truncate">{title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

SearchComponent.propTypes = {
  onResults: PropTypes.func,
  onSearch: PropTypes.func,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  showSuggestions: PropTypes.bool,
  autoFocus: PropTypes.bool
}

export default SearchComponent
