import apiClient from './apiClient'

class SearchService {
  // Search across courses, lessons, and modules
  async search(query, scope = 'all', limit = 20, offset = 0) {
    const params = new URLSearchParams({
      q: query,
      scope,
      limit,
      offset
    })

    const response = await apiClient.get(`/search?${params}`)
    return response.data
  }

  // Get search suggestions
  async getSuggestions() {
    const response = await apiClient.get('/search/suggestions')
    return response.data
  }

  // Advanced search with filters
  async advancedSearch(query, filters = {}, limit = 20, offset = 0) {
    const params = new URLSearchParams({
      q: query,
      limit,
      offset,
      ...filters
    })

    const response = await apiClient.get(`/search/advanced?${params}`)
    return response.data
  }

  // Search courses only
  async searchCourses(query, limit = 20, offset = 0) {
    return this.search(query, 'courses', limit, offset)
  }

  // Search lessons only
  async searchLessons(query, limit = 20, offset = 0) {
    return this.search(query, 'lessons', limit, offset)
  }

  // Search modules only
  async searchModules(query, limit = 20, offset = 0) {
    return this.search(query, 'modules', limit, offset)
  }
}

export default new SearchService()
