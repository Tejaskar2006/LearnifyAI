const axios = require('axios')
const config = require('../config/appConfig')

// Simple in-memory cache to mitigate rate limits
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour
const cache = new Map() // key: query|host => { expiresAt, data }

const getCacheKey = (host, query) => `${host}::${(query || '').trim().toLowerCase()}`

const normalizeQuery = (q) => {
  if (!q) return ''
  const trimmed = String(q).trim()
  // Remove common fluff words and punctuation (keep + for languages like C++)
  const cleaned = trimmed
    .replace(/["'`]/g, '')
    .replace(/[?.,!()]/g, '')
    .replace(/\s+/g, ' ')
  // Shorten overly long queries
  return cleaned.length > 80 ? cleaned.slice(0, 80) : cleaned
}

const simplifyQuery = (q) => {
  if (!q) return ''
  return q
    .replace(/\boverview\b|\bhistory\b|\bapplications\b|\bintroduction\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const getCached = (host, query) => {
  const key = getCacheKey(host, query)
  const item = cache.get(key)
  if (item && item.expiresAt > Date.now()) return item.data
  if (item) cache.delete(key)
  return null
}

const setCached = (host, query, data) => {
  cache.set(getCacheKey(host, query), { data, expiresAt: Date.now() + CACHE_TTL_MS })
}

// Generic GET with small retry to handle transient socket aborts (e.g., wsarecv ECONNRESET)
const delay = (ms) => new Promise((r) => setTimeout(r, ms))
const requestWithRetry = async (url, options = {}, attempts = 2) => {
  let lastErr
  for (let i = 0; i < attempts; i += 1) {
    try {
      const resp = await axios.get(url, { timeout: 7000, ...options })
      return resp
    } catch (err) {
      lastErr = err
      const msg = String(err?.message || '')
      const status = err?.response?.status
      // Retry on network-level failures (no HTTP status) or 5xx
      const shouldRetry = !status || (status >= 500 && status < 600) || /ECONNRESET|socket|wsarecv|aborted/i.test(msg)
      if (!shouldRetry || i === attempts - 1) break
      await delay(400 * (i + 1))
    }
  }
  throw lastErr
}

// Check if a YouTube video ID is embeddable via oEmbed endpoint
const isEmbeddable = async (id) => {
  if (!id) return false
  try {
    const url = 'https://www.youtube.com/oembed'
    await axios.get(url, {
      params: {
        url: `https://www.youtube.com/watch?v=${id}`,
        format: 'json'
      },
      timeout: 4000
    })
    return true
  } catch (err) {
    return false
  }
}

// Prefer embeddable candidates; test a few to avoid extra latency
const preferEmbeddable = async (list, maxChecks = 8) => {
  if (!Array.isArray(list) || list.length === 0) return []
  const checked = []
  let checks = 0
  for (const item of list) {
    if (!item?.id) continue
    if (checks >= maxChecks) {
      // If we reached the check limit and have at least one, return what we have
      break
    }
    // eslint-disable-next-line no-await-in-loop
    const ok = await isEmbeddable(item.id)
    checks += 1
    if (ok) checked.push(item)
  }
  // If none passed, fall back to original list
  return checked.length ? checked : list
}

const searchVideos = async (query) => {
  if (!config.rapidApi.key) {
    // We may still use official YouTube Data API if available
  }

  const host = (config.rapidApi.host || '').toLowerCase()
  const q1 = normalizeQuery(query)
  const q2 = simplifyQuery(q1)

  // Prefer official YouTube Data API v3 if configured (more reliable than RapidAPI)
  if (config.youtube.apiKey) {
    const cacheKeyHost = 'youtube.googleapis.com'
    const cached = getCached(cacheKeyHost, q1)
    if (cached) return cached

    try {
      const url = 'https://www.googleapis.com/youtube/v3/search'
      const params = {
        key: config.youtube.apiKey,
        q: q1,
        part: 'snippet',
        maxResults: 5,
        type: 'video',
        videoEmbeddable: 'true',
        videoSyndicated: 'true',
        safeSearch: 'moderate'
      }
      const response = await requestWithRetry(url, { params })
      let mapped = (response.data?.items || [])
        .filter((it) => it?.id?.videoId)
        .map((it) => ({
          id: it.id.videoId,
          title: it.snippet?.title,
          description: it.snippet?.description || '',
          thumbnail: it.snippet?.thumbnails?.default?.url || it.snippet?.thumbnails?.medium?.url
        }))
        .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
      mapped = await preferEmbeddable(mapped)

      if ((!mapped || mapped.length === 0) && q2 && q2 !== q1) {
        const response2 = await requestWithRetry(url, { params: { ...params, q: q2 } })
        mapped = (response2.data?.items || [])
          .filter((it) => it?.id?.videoId)
          .map((it) => ({
            id: it.id.videoId,
            title: it.snippet?.title,
            description: it.snippet?.description || '',
            thumbnail: it.snippet?.thumbnails?.default?.url || it.snippet?.thumbnails?.medium?.url
          }))
          .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
        mapped = await preferEmbeddable(mapped)
      }

      setCached(cacheKeyHost, mapped.length ? (mapped === (response.data?.items || []) ? q1 : q2) : q1, mapped)
      return mapped
    } catch (_) {
      // Fall through to RapidAPI providers
    }
  }

  // RapidAPI YouTube Data API v3 proxies (common host names: youtube-v31.p.rapidapi.com, youtube-v3)
  if (host.includes('youtube-v3')) {
    const cached = getCached(host, q1)
    if (cached) return cached

    try {
      const url = `https://${host}/search`
      const response = await requestWithRetry(url, {
        params: {
          q: q1,
          type: 'video',
          maxResults: 8,
          part: 'snippet',
          videoEmbeddable: 'true',
          videoSyndicated: 'true'
        },
        headers: {
          'X-RapidAPI-Key': config.rapidApi.key,
          'X-RapidAPI-Host': host
        }
      })

      const items = response.data?.items || []
      let mapped = items
        .filter((it) => it?.id?.videoId)
        .map((it) => ({
          id: it.id.videoId,
          title: it.snippet?.title,
          description: it.snippet?.description || '',
          thumbnail: it.snippet?.thumbnails?.default?.url || it.snippet?.thumbnails?.medium?.url
        }))
        .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
      if (mapped.length > 0) {
        mapped = await preferEmbeddable(mapped)
        setCached(host, q1, mapped)
        return mapped
      }
      // Fallback with simplified query if nothing found
      if (q2 && q2 !== q1) {
        const fallbackResp = await requestWithRetry(url, {
          params: { q: q2, type: 'video', maxResults: 8, part: 'snippet', videoEmbeddable: 'true', videoSyndicated: 'true' },
          headers: { 'X-RapidAPI-Key': config.rapidApi.key, 'X-RapidAPI-Host': host }
        })
        const items2 = fallbackResp.data?.items || []
        let mapped2 = items2
          .filter((it) => it?.id?.videoId)
          .map((it) => ({
            id: it.id.videoId,
            title: it.snippet?.title,
            description: it.snippet?.description || '',
            thumbnail: it.snippet?.thumbnails?.default?.url || it.snippet?.thumbnails?.medium?.url
          }))
          .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
        mapped2 = await preferEmbeddable(mapped2)
        setCached(host, q2, mapped2)
        return mapped2
      }
      return []
    } catch (err) {
      const status = err?.response?.status
      if (status === 429) return []
      if (status === 401 || status === 403) {
        // Fall through to try other providers
      } else {
        // Unknown error: fall through to try other providers
      }
    }
  }

  if (host.includes('youtube138.p.rapidapi.com')) {
    // Cache check
    const cached = getCached(host, q1)
    if (cached) return cached

    try {
      // Use youtube138 search endpoint
      const url = `https://youtube138.p.rapidapi.com/search/`
      const response = await requestWithRetry(url, {
        params: {
          q: q1,
          hl: 'en',
          gl: 'US'
        },
        headers: {
          'X-RapidAPI-Key': config.rapidApi.key,
          'X-RapidAPI-Host': host
        }
      })

      const items = response.data?.contents || []
      let mapped = items
        .filter((it) => it?.video)
        .slice(0, 8)
        .map((it) => ({
          id: it.video.videoId,
          title: it.video.title,
          description: Array.isArray(it.video.descriptionSnippet)
            ? it.video.descriptionSnippet.map(d => d.text).join(' ')
            : '',
          thumbnail: it.video.thumbnails?.[0]?.url
        }))
        .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
      mapped = await preferEmbeddable(mapped)
      if (mapped.length === 0 && q2 && q2 !== q1) {
        const fallback = await requestWithRetry(url, {
          params: { q: q2, hl: 'en', gl: 'US' },
          headers: { 'X-RapidAPI-Key': config.rapidApi.key, 'X-RapidAPI-Host': host }
        })
        const items2 = fallback.data?.contents || []
        mapped = items2
          .filter((it) => it?.video)
          .slice(0, 8)
          .map((it) => ({
            id: it.video.videoId,
            title: it.video.title,
            description: Array.isArray(it.video.descriptionSnippet)
              ? it.video.descriptionSnippet.map(d => d.text).join(' ')
              : '',
            thumbnail: it.video.thumbnails?.[0]?.url
          }))
          .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
        mapped = await preferEmbeddable(mapped)
      }
      setCached(host, mapped.length ? (mapped === items ? q1 : q2) : q1, mapped)
      return mapped
    } catch (err) {
      const status = err?.response?.status
      if (status === 429) {
        // Graceful fallback on rate limit
        return []
      }
      if (status === 401 || status === 403) {
        // Fall through to default provider
      } else {
        // Unknown error: fall through
      }
    }
  }

  // Default: youtube-search-and-download
  // Default provider with caching
  const cached = getCached(host || 'youtube-search-and-download.p.rapidapi.com', q1)
  if (cached) return cached

  try {
    const defaultHost = 'youtube-search-and-download.p.rapidapi.com'
    const response = await requestWithRetry(`https://${defaultHost}/search`, {
      params: {
        query: q1,
        type: 'v'
      },
      headers: {
        'X-RapidAPI-Key': config.rapidApi.key,
        'X-RapidAPI-Host': defaultHost
      }
    })

    const items = response.data.contents || []

    let mapped = items
      .filter((item) => item.video)
      .slice(0, 3)
      .map((item) => ({
        id: item.video.videoId,
        title: item.video.title,
        description: item.video.descriptionSnippet?.map((d) => d.text).join(' ') || '',
        thumbnail: item.video.thumbnails?.[0]?.url
      }))
      .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
    mapped = await preferEmbeddable(mapped)
    if (mapped.length === 0 && q2 && q2 !== q1) {
      const fallbackResp = await requestWithRetry(`https://${defaultHost}/search`, {
        params: { query: q2, type: 'v' },
        headers: { 'X-RapidAPI-Key': config.rapidApi.key, 'X-RapidAPI-Host': defaultHost }
      })
      const items2 = fallbackResp.data.contents || []
      mapped = items2
        .filter((item) => item.video)
        .slice(0, 3)
        .map((item) => ({
          id: item.video.videoId,
          title: item.video.title,
          description: item.video.descriptionSnippet?.map((d) => d.text).join(' ') || '',
          thumbnail: item.video.thumbnails?.[0]?.url
        }))
        .filter((v) => !/\bshorts\b|#shorts/i.test(v.title || ''))
      mapped = await preferEmbeddable(mapped)
    }
    setCached(defaultHost, mapped.length ? (mapped === items ? q1 : q2) : q1, mapped)
    return mapped
  } catch (err) {
    const status = err?.response?.status
    if (status === 429) {
      return []
    }
    if (status === 401 || status === 403) {
      return []
    }
    throw err
  }
}

module.exports = {
  searchVideos,
  isEmbeddable
}
