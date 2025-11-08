import apiClient from './apiClient'

const youtubeClient = {
  async search(query) {
    if (!query) return []
    const { data } = await apiClient.get('/youtube', {
      params: { query }
    })
    return data?.data || []
  }
}

export default youtubeClient
