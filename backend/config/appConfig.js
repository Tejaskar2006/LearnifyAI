module.exports = {
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  ai: {
    provider: process.env.AI_PROVIDER || 'openai',
    openAIKey: process.env.OPENAI_API_KEY,
    openAIModel: process.env.AI_OPENAI_MODEL,
    geminiKey: process.env.GEMINI_API_KEY,
    geminiModel: process.env.AI_GEMINI_MODEL
  },
  youtube: {
    apiKey: process.env.YOUTUBE_API_KEY
  },
  rapidApi: {
    key: process.env.RAPIDAPI_KEY,
    host: process.env.RAPIDAPI_HOST || 'youtube-search-and-download.p.rapidapi.com'
  }
}
