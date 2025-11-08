import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, ExternalLink, RefreshCw, Volume2, Pause, Square, CheckCircle, Circle } from 'lucide-react'
import PropTypes from 'prop-types'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import apiClient from '../services/apiClient'
import Spinner from '../components/ui/Spinner'
import useAuth from '../hooks/useAuth'
import youtubeClient from '../services/youtubeClient'
import { useProgress } from '../contexts/ProgressContext'
import { useBookmarks } from '../contexts/BookmarkContext'
import BookmarkButton from '../components/ui/BookmarkButton'

const renderDefaultBlock = (block, idx) => {
  const textContent = block?.text || (Array.isArray(block?.items) ? block.items.join('\n') : '')
  if (!textContent) return null
  return (
    <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
      <p className="whitespace-pre-wrap leading-relaxed">{textContent}</p>
    </div>
  )
}

const VideoBlock = ({ block, onResolved }) => {
  const query = block?.query || block?.text || 'Learning resource'
  const [loading, setLoading] = useState(!block?.url)
  const [error, setError] = useState('')
  const [videoUrl, setVideoUrl] = useState(block?.url || '')
  const [videoWatchUrl, setVideoWatchUrl] = useState('')
  const [videoTitle, setVideoTitle] = useState(block?.title || '')

  const searchForVideo = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const results = await youtubeClient.search(query)
      const first = results.find((item) => item?.id)
      if (first && first.id) {
        const embed = `https://www.youtube.com/embed/${first.id}?rel=0&modestbranding=1`
        setVideoUrl(embed)
        setVideoWatchUrl(`https://www.youtube.com/watch?v=${first.id}`)
        setVideoTitle(first.title || query)
        onResolved?.({ url: embed, watchUrl: `https://www.youtube.com/watch?v=${first.id}`, title: first.title || query })
      } else {
        setError('No embeddable video found for this topic.')
      }
    } catch (err) {
      setError(err?.message || 'Unable to load video suggestions right now.')
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => {
    if (!block?.url) {
      searchForVideo()
    }
  }, [block?.url, searchForVideo])

  useEffect(() => {
    if (block?.url) {
      setVideoUrl(block.url)
      if (block.url.includes('embed/')) {
        const id = block.url.split('embed/')[1]?.split('?')[0]
        setVideoWatchUrl(id ? `https://www.youtube.com/watch?v=${id}` : block.url)
      } else {
        setVideoWatchUrl(block.url)
      }
    }
    if (block?.title) {
      setVideoTitle(block.title)
    }
  }, [block?.url, block?.title])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.25em] text-primary-200">Video suggestion</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:border-primary-400 hover:text-primary-200"
            onClick={searchForVideo}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href={videoWatchUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:border-primary-400 hover:text-primary-200"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open
          </a>
        </div>
      </div>

      <div className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
        {loading ? (
          <div className="flex h-full w-full items-center justify-center">
            <Spinner label="Finding a video" />
          </div>
        ) : videoUrl ? (
          <iframe
            title={videoTitle || query}
            src={videoUrl}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-slate-400">
            {error || `Search query: ${query}`}
          </div>
        )}
      </div>

      {videoTitle ? (
        <p className="text-xs text-slate-400">{videoTitle}</p>
      ) : null}
    </div>
  )
}

VideoBlock.propTypes = {
  block: PropTypes.shape({
    url: PropTypes.string,
    query: PropTypes.string,
    title: PropTypes.string,
    text: PropTypes.string
  }).isRequired,
  onResolved: PropTypes.func
}

const blockRenderers = {
  heading: (block, idx) => (
    <h3 key={idx} className="text-xl font-semibold text-white">
      {block.text}
    </h3>
  ),
  paragraph: (block, idx) => (
    <p key={idx} className="text-sm leading-relaxed text-slate-200">
      {block.text}
    </p>
  ),
  text: (block, idx) => (
    <p key={idx} className="text-sm leading-relaxed text-slate-200">
      {block.text}
    </p>
  ),
  summary: renderDefaultBlock,
  quote: (block, idx) => (
    <blockquote key={idx} className="rounded-2xl border-l-4 border-primary-400/70 bg-white/5 px-5 py-3 text-sm italic text-slate-200">
      {block.text}
    </blockquote>
  ),
  list: (block, idx) => (
    <ul key={idx} className="list-disc space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
      {block.items?.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ),
  bullets: (block, idx) => (
    <ul key={idx} className="list-disc space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
      {block.items?.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ),
  steps: (block, idx) => (
    <ol key={idx} className="list-decimal space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
      {block.items?.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  ),
  code: (block, idx) => (
    <pre
      key={idx}
      className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/80 p-4 text-xs text-emerald-200"
    >
      <code>{block.text}</code>
    </pre>
  ),
  video: (block, idx, options) => (
    <VideoBlock
      // eslint-disable-next-line react/no-array-index-key
      key={`video-${idx}`}
      block={block}
      onResolved={options?.onVideoResolved ? (payload) => options.onVideoResolved(idx, payload) : undefined}
    />
  ),
  mcq: (block, idx, options) => {
    const state = options?.mcqState?.[idx] || {}
    const selected = state.selected
    const checking = !!state.checking
    const result = state.result

    const onSelect = options?.onMcqSelect ? () => options.onMcqSelect(idx, selected === undefined ? 0 : selected) : undefined
    return (
      <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
        <p className="font-semibold text-white">{block.question}</p>
        <ul className="mt-3 space-y-2">
          {block.options?.map((option, optIdx) => {
            const isSelected = selected === optIdx
            return (
              <li
                key={`${option}-${optIdx}`}
                onClick={() => options?.onMcqSelect && options.onMcqSelect(idx, optIdx)}
                className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2 text-xs transition ${isSelected
                  ? 'border-primary-500/50 bg-primary-500/10 text-primary-200'
                  : 'border-white/10 text-slate-300 hover:border-white/20 hover:bg-white/10'}
                `}
              >
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/20 text-[10px] text-slate-200">
                  {optIdx + 1}
                </span>
                <span>{option}</span>
              </li>
            )
          })}
        </ul>
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            disabled={selected === undefined || checking}
            onClick={() => options?.onMcqSubmit && options.onMcqSubmit(idx)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              selected === undefined || checking
                ? 'border-white/10 text-slate-400 opacity-60 cursor-not-allowed'
                : 'border-primary-500/60 bg-primary-500/10 text-primary-200 hover:bg-primary-500/20'
            }`}
          >
            {checking ? 'Checking…' : 'Submit'}
          </button>
          {result ? (
            <span className={`text-xs ${result.correct ? 'text-emerald-300' : 'text-red-300'}`}>
              {result.correct ? 'Correct' : 'Incorrect'}
            </span>
          ) : null}
        </div>
        {result?.explanation ? (
          <p className="mt-2 text-xs text-slate-400">Explanation: {result.explanation}</p>
        ) : null}
      </div>
    )
  }
}

const renderBlock = (block, idx, options = {}) => {
  if (!block || typeof block !== 'object') return null
  const normalizedType = (block.type || '').toLowerCase().trim()

  // If this is a video block, update the query based on the previous heading
  if (normalizedType === 'video' && options.previousHeading) {
    block = {
      ...block,
      query: options.previousHeading
    }
  }

  const renderer = blockRenderers[normalizedType]
  return renderer ? renderer(block, idx, options) : renderDefaultBlock(block, idx)
}

const LessonPage = () => {
  const { lessonId } = useParams()
  const { token } = useAuth()
  const { updateLessonProgress, isLessonCompleted } = useProgress()
  const { loadBookmarks } = useBookmarks()

  const [loading, setLoading] = useState(true)
  const [lesson, setLesson] = useState(null)
  const [downloadingPdf, setDownloadingPdf] = useState(false)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [isPausedAudio, setIsPausedAudio] = useState(false)
  const [lessonCompleted, setLessonCompleted] = useState(false)
  const [updatingProgress, setUpdatingProgress] = useState(false)
  const contentRef = useRef(null)
  const speechSynthesisRef = useRef(null)
  const [mcqState, setMcqState] = useState({})

  const handleVideoResolved = useCallback((videoIndex, payload) => {
    setLesson((prev) => {
      if (!prev) return prev
      const updated = { ...prev }
      if (!Array.isArray(updated.content) || !updated.content[videoIndex]) return prev
      updated.content = [...updated.content]
      updated.content[videoIndex] = {
        ...updated.content[videoIndex],
        url: payload.url,
        title: payload.title,
        resolvedAt: new Date().toISOString()
      }

        // Persist chosen video to backend (fire-and-forget). Backend will validate embeddability.
        ; (async () => {
          try {
            // Extract videoId from watchUrl or embed url
            let videoId = ''
            if (payload.watchUrl) {
              const m = String(payload.watchUrl).match(/[?&]v=([A-Za-z0-9_-]{6,})/)
              if (m) videoId = m[1]
            }
            if (!videoId && payload.url) {
              const m2 = String(payload.url).match(/embed\/([A-Za-z0-9_-]{6,})/)
              if (m2) videoId = m2[1]
            }
            if (videoId && lessonId) {
              await apiClient.post(`/lessons/${lessonId}/video`, {
                blockIndex: videoIndex,
                videoId,
                query: payload.query || undefined
              })
            }
          } catch (err) {
            // ignore persistence errors (toast shown by interceptor)
          }
        })()

      return updated
    })
  }, [lessonId])

  // Load bookmarks on mount
  useEffect(() => {
    loadBookmarks()
  }, [loadBookmarks])

  useEffect(() => {
    const fetchLesson = async () => {
      setLoading(true)
      try {
        const { data } = await apiClient.get(`/lessons/${lessonId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (data?.success) {
          setLesson(data.data)
          // Check if lesson is already completed
          setLessonCompleted(isLessonCompleted(lessonId))
        }
      } catch (_) {
        // toast handled globally
      } finally {
        setLoading(false)
      }
    }

    fetchLesson()
  }, [lessonId, token, isLessonCompleted])

  // Extract readable text from lesson content
  const extractReadableText = useCallback(() => {
    if (!lesson) return ''

    let text = `Lesson: ${lesson.title}\n\n`

    if (Array.isArray(lesson.objectives) && lesson.objectives.length > 0) {
      text += 'Learning Objectives:\n'
      lesson.objectives.forEach(obj => {
        text += `• ${obj}\n`
      })
      text += '\n'
    }

    lesson.content?.forEach(block => {
      if (!block || typeof block !== 'object') return

      const type = (block.type || '').toLowerCase().trim()

      switch (type) {
        case 'heading':
          text += `${block.text}\n\n`
          break
        case 'paragraph':
        case 'text':
          text += `${block.text}\n\n`
          break
        case 'quote':
          text += `Quote: ${block.text}\n\n`
          break
        case 'list':
        case 'bullets':
          if (Array.isArray(block.items)) {
            block.items.forEach(item => {
              text += `• ${item}\n`
            })
            text += '\n'
          }
          break
        case 'steps':
          if (Array.isArray(block.items)) {
            text += 'Steps:\n'
            block.items.forEach((item, idx) => {
              text += `${idx + 1}. ${item}\n`
            })
            text += '\n'
          }
          break
        case 'mcq':
          text += `Question: ${block.question}\n`
          if (Array.isArray(block.options)) {
            block.options.forEach((option, idx) => {
              text += `${idx + 1}. ${option}\n`
            })
          }
          text += '\n'
          break
        case 'summary':
          if (block.text || (Array.isArray(block.items) && block.items.length > 0)) {
            text += `Summary: ${block.text || block.items.join(' ')}\n\n`
          }
          break
        // Skip video, code, and other non-text content
        case 'video':
        case 'code':
          break
        default:
          if (block.text) {
            text += `${block.text}\n\n`
          }
      }
    })

    return text.trim()
  }, [lesson])

  const onMcqSelect = useCallback((index, optIdx) => {
    setMcqState(prev => ({
      ...prev,
      [index]: { ...(prev[index] || {}), selected: optIdx }
    }))
  }, [])

  const onMcqSubmit = useCallback(async (index) => {
    setMcqState(prev => ({
      ...prev,
      [index]: { ...(prev[index] || {}), checking: true }
    }))
    try {
      const selected = mcqState[index]?.selected
      if (selected === undefined) return
      const { data } = await apiClient.post(`/lessons/${lessonId}/mcq/check`, { index, selected }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      if (data?.success) {
        setMcqState(prev => ({
          ...prev,
          [index]: { selected, checking: false, result: data.data }
        }))
      } else {
        setMcqState(prev => ({
          ...prev,
          [index]: { ...(prev[index] || {}), checking: false }
        }))
      }
    } catch (_) {
      setMcqState(prev => ({
        ...prev,
        [index]: { ...(prev[index] || {}), checking: false }
      }))
    }
  }, [lessonId, token, mcqState])

  // Handle audio playback
  const handleAudioPlayback = useCallback(async () => {
    if (!lesson) return

    // Check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in your browser.')
      return
    }

    const synth = window.speechSynthesis

    // Stop any existing speech
    if (speechSynthesisRef.current) {
      synth.cancel()
      speechSynthesisRef.current = null
      setIsPlayingAudio(false)
      setIsPausedAudio(false)
      return
    }

    // Extract text content
    const textToSpeak = extractReadableText()
    if (!textToSpeak) {
      alert('No readable content found in this lesson.')
      return
    }

    try {
      const utterance = new SpeechSynthesisUtterance(textToSpeak)

      // Configure speech settings
      utterance.rate = 0.9 // Slightly slower than default
      utterance.pitch = 1
      utterance.volume = 1

      // Set voice preference (try to find a female voice, fallback to default)
      const voices = synth.getVoices()
      const preferredVoice = voices.find(voice =>
        voice.name.toLowerCase().includes('female') ||
        voice.name.toLowerCase().includes('karen') ||
        voice.name.toLowerCase().includes('samantha') ||
        voice.lang.startsWith('en-')
      ) || voices.find(voice => voice.lang.startsWith('en-')) || voices[0]

      if (preferredVoice) {
        utterance.voice = preferredVoice
      }

      // Handle speech events
      utterance.onstart = () => {
        setIsPlayingAudio(true)
        setIsPausedAudio(false)
      }

      utterance.onend = () => {
        setIsPlayingAudio(false)
        setIsPausedAudio(false)
        speechSynthesisRef.current = null
      }

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error)
        setIsPlayingAudio(false)
        setIsPausedAudio(false)
        speechSynthesisRef.current = null
      }

      utterance.onpause = () => {
        setIsPausedAudio(true)
      }

      utterance.onresume = () => {
        setIsPausedAudio(false)
      }

      // Start speaking
      speechSynthesisRef.current = utterance
      synth.speak(utterance)

    } catch (error) {
      console.error('Audio playback error:', error)
      alert('Failed to start audio playback. Please try again.')
    }
  }, [lesson, extractReadableText])

  // Pause/Resume audio
  const toggleAudioPause = useCallback(() => {
    if (!speechSynthesisRef.current) return

    const synth = window.speechSynthesis

    if (synth.paused) {
      synth.resume()
    } else {
      synth.pause()
    }
  }, [])

  // Stop audio completely
  const stopAudio = useCallback(() => {
    if (!speechSynthesisRef.current) return

    const synth = window.speechSynthesis
    synth.cancel()
    speechSynthesisRef.current = null
    setIsPlayingAudio(false)
    setIsPausedAudio(false)
  }, [])

  // Handle lesson completion toggle
  const handleLessonCompletion = useCallback(async () => {
    if (!lesson) return

    try {
      setUpdatingProgress(true)
      const newCompletedStatus = !lessonCompleted
      await updateLessonProgress(lessonId, newCompletedStatus, 0, null)
      setLessonCompleted(newCompletedStatus)
    } catch (error) {
      console.error('Failed to update lesson progress:', error)
    } finally {
      setUpdatingProgress(false)
    }
  }, [lesson, lessonCompleted, lessonId, updateLessonProgress])

  const handleDownloadPdf = async () => {
    if (!contentRef.current || downloadingPdf) return

    setDownloadingPdf(true)

    // Apply print-friendly styles temporarily
    const applyPrintStyles = (element) => {
      // Main container
      element.style.backgroundColor = '#ffffff'
      element.style.color = '#000000'
      element.style.fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

      // Find and style all child elements
      const allElements = element.querySelectorAll('*')
      allElements.forEach(el => {
        // Set text colors for readability
        if (el.style) {
          if (el.classList.contains('text-white')) el.style.color = '#000000'
          if (el.classList.contains('text-slate-200')) el.style.color = '#374151'
          if (el.classList.contains('text-slate-300')) el.style.color = '#6b7280'
          if (el.classList.contains('text-slate-400')) el.style.color = '#9ca3af'
          if (el.classList.contains('text-primary-200')) el.style.color = '#1e293b'
          if (el.classList.contains('text-emerald-200')) el.style.color = '#065f46'
          if (el.classList.contains('border-white')) el.style.borderColor = '#e5e7eb'
          if (el.classList.contains('border-slate-950')) el.style.borderColor = '#1f2937'
          if (el.classList.contains('bg-white')) el.style.backgroundColor = '#ffffff'
          if (el.classList.contains('bg-slate-900')) el.style.backgroundColor = '#f9fafb'
          if (el.classList.contains('bg-black')) el.style.backgroundColor = '#f8fafc'
          if (el.classList.contains('border-white/10')) el.style.borderColor = '#e5e7eb'
          if (el.classList.contains('border-white/5')) el.style.borderColor = '#e5e7eb'
          if (el.classList.contains('border-white/20')) el.style.borderColor = '#e5e7eb'
        }

        // Handle iframes (videos) - replace with YouTube links
        if (el.tagName === 'IFRAME') {
          const parent = el.parentElement
          const videoTitle = el.getAttribute('title') || 'Video Content'
          const src = el.getAttribute('src') || ''
          let youtubeUrl = ''

          // Extract YouTube URL from embed src
          if (src.includes('youtube.com/embed/')) {
            const videoId = src.split('youtube.com/embed/')[1]?.split('?')[0]
            if (videoId) {
              youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`
            }
          } else if (src.includes('youtu.be/')) {
            const videoId = src.split('youtu.be/')[1]?.split('?')[0]
            if (videoId) {
              youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`
            }
          }

          if (parent) {
            parent.style.backgroundColor = '#f8fafc'
            parent.style.border = '1px solid #e5e7eb'
            parent.style.borderRadius = '12px'
            parent.style.padding = '24px 20px'
            parent.style.display = 'flex'
            parent.style.flexDirection = 'column'
            parent.style.alignItems = 'center'
            parent.style.justifyContent = 'center'
            parent.style.gap = '10px'

            const placeholder = document.createElement('div')
            placeholder.style.cssText = `
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              width: 100%;
              gap: 6px;
              text-align: center;
              font-family: system-ui, -apple-system, sans-serif;
              color: #1f2937;
            `

            placeholder.innerHTML = `
              <div style="font-size: 26px;">🎥</div>
              <div style="font-weight: 700; font-size: 17px; color: #1e293b;">${videoTitle}</div>
              <div style="font-size: 14px; color: #64748b;">Watch this video for additional learning content</div>
              ${youtubeUrl ? `<div style="font-size: 13px; color: #2563eb; font-weight: 600; word-break: break-all;">YouTube Link: ${youtubeUrl}</div>` : '<div style="font-size: 13px; color: #64748b;">Video link not available</div>'}
            `
            parent.replaceChild(placeholder, el)
          }
        }

        // Improve styling for better PDF appearance
        if (el.tagName === 'H1') {
          el.style.fontSize = '28px'
          el.style.fontWeight = '800'
          el.style.color = '#1e293b'
          el.style.margin = '24px 0 16px 0'
          el.style.lineHeight = '1.2'
        }

        if (el.tagName === 'H3') {
          el.style.fontSize = '20px'
          el.style.fontWeight = '700'
          el.style.color = '#1e293b'
          el.style.margin = '20px 0 12px 0'
          el.style.lineHeight = '1.3'
        }

        if (el.tagName === 'P') {
          el.style.fontSize = '15px'
          el.style.lineHeight = '1.6'
          el.style.margin = '8px 0'
          el.style.color = '#374151'
        }

        if (el.tagName === 'PRE') {
          el.style.fontSize = '13px'
          el.style.lineHeight = '1.5'
          el.style.margin = '16px 0'
          el.style.padding = '16px'
          el.style.borderRadius = '8px'
          el.style.backgroundColor = '#f8fafc'
          el.style.border = '1px solid #e2e8f0'
        }

        if (el.tagName === 'CODE') {
          el.style.fontFamily = '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace'
          el.style.color = '#1e293b'
        }

        // Style MCQ options
        if (el.classList.contains('rounded-xl')) {
          el.style.border = '1px solid #d1d5db'
          el.style.borderRadius = '6px'
          el.style.padding = '8px 12px'
          el.style.margin = '4px 0'
          el.style.backgroundColor = el.classList.contains('border-emerald-500') ? '#ecfdf5' : '#ffffff'
        }

        // Add page breaks before major sections
        if (el.tagName === 'H3' || el.classList.contains('rounded-2xl')) {
          el.style.pageBreakBefore = 'avoid'
          el.style.pageBreakInside = 'avoid'
        }
      })
    }

    try {
      // Clone the content element to avoid modifying the visible DOM
      const clonedElement = contentRef.current.cloneNode(true)

      // Apply print-friendly styles to the cloned element
      applyPrintStyles(clonedElement)

      // Hide the cloned element (position off-screen)
      clonedElement.style.position = 'absolute'
      clonedElement.style.left = '-9999px'
      clonedElement.style.top = '-9999px'
      clonedElement.style.width = contentRef.current.scrollWidth + 'px'
      clonedElement.style.height = 'auto'

      // Temporarily add cloned element to DOM for html2canvas
      document.body.appendChild(clonedElement)

      // Wait a bit for styles to apply
      await new Promise(resolve => setTimeout(resolve, 100))

      // Capture at higher resolution
      const canvas = await html2canvas(clonedElement, {
        backgroundColor: '#ffffff',
        scale: window.devicePixelRatio * 2, // Higher resolution
        useCORS: true,
        allowTaint: true,
        width: clonedElement.scrollWidth,
        height: clonedElement.scrollHeight,
        windowWidth: clonedElement.scrollWidth,
        windowHeight: clonedElement.scrollHeight
      })

      // Remove the cloned element from DOM
      document.body.removeChild(clonedElement)

      // Create PDF with multiple pages if needed
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()

      // Convert canvas to image
      const imgData = canvas.toDataURL('image/png')

      // Calculate how many pages we need
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = imgWidth / imgHeight
      const pageHeightPx = (pdfHeight / pdfWidth) * imgWidth

      let yPosition = 0
      let pageNumber = 1

      while (yPosition < imgHeight) {
        // Create a temporary canvas for this page slice
        const pageCanvas = document.createElement('canvas')
        const pageCtx = pageCanvas.getContext('2d')
        pageCanvas.width = imgWidth
        pageCanvas.height = Math.min(pageHeightPx, imgHeight - yPosition)

        // Draw the slice of the original canvas
        pageCtx.drawImage(
          canvas,
          0, yPosition, imgWidth, pageCanvas.height, // Source
          0, 0, imgWidth, pageCanvas.height // Destination
        )

        // Add to PDF
        const pageImgData = pageCanvas.toDataURL('image/png')
        const pageImgProps = pdf.getImageProperties(pageImgData)
        const pageImgHeight = (pageImgProps.height * pdfWidth) / pageImgProps.width

        if (pageNumber > 1) {
          pdf.addPage()
        }

        pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, pageImgHeight)

        yPosition += pageHeightPx
        pageNumber++
      }

      // Save the PDF
      pdf.save(`${lesson?.title || 'lesson'}.pdf`)

    } finally {
      // Reset downloading state
      setDownloadingPdf(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label="Loading lesson" />
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-slate-300">
        <p className="text-lg font-semibold text-white">Lesson not found</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 hover:border-primary-400 hover:text-primary-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to={lesson.courseId ? `/courses/${lesson.courseId}` : '/'} className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-primary-200">
          <ArrowLeft className="h-4 w-4" />
          Back to course
        </Link>
        <div className="flex items-center gap-2">
          <BookmarkButton
            itemType="lesson"
            itemId={lessonId}
            itemData={{
              title: lesson?.title,
              description: lesson?.objectives?.join(' ') || 'Lesson content'
            }}
            size="sm"
            variant="ghost"
            className="hidden sm:flex"
          />

          <button
            type="button"
            onClick={handleLessonCompletion}
            disabled={updatingProgress}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              lessonCompleted
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                : 'border-white/10 text-slate-200 hover:border-primary-400 hover:text-primary-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {updatingProgress ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-transparent"></div>
            ) : lessonCompleted ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {lessonCompleted ? 'Completed' : 'Mark Complete'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-primary-400 hover:text-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {downloadingPdf ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-transparent"></div>
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Download PDF</span>
              </>
            )}
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleAudioPlayback}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-primary-400 hover:text-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!lesson}
            >
              {isPlayingAudio ? (
                isPausedAudio ? (
                  <>
                    <Volume2 className="h-4 w-4" />
                    Resume Audio
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    Playing...
                  </>
                )
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  Play Audio
                </>
              )}
            </button>
            {isPlayingAudio && (
              <button
                type="button"
                onClick={toggleAudioPause}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-2 text-xs font-semibold text-slate-200 hover:border-primary-400 hover:text-primary-200"
                title={isPausedAudio ? "Resume" : "Pause"}
              >
                {isPausedAudio ? (
                  <Volume2 className="h-3 w-3" />
                ) : (
                  <Pause className="h-3 w-3" />
                )}
              </button>
            )}
            {isPlayingAudio && (
              <button
                type="button"
                onClick={stopAudio}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/20 px-2 py-2 text-xs font-semibold text-red-400 hover:border-red-400 hover:bg-red-500/10"
                title="Stop Audio"
              >
                <Square className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      <section ref={contentRef} className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Lesson</p>
          <h1 className="text-3xl font-semibold text-white">{lesson.title}</h1>
          {Array.isArray(lesson.objectives) && lesson.objectives.length > 0 ? (
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Objectives</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-200">
                {lesson.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          {(() => {
            let lastHeading = '';
            return lesson.content?.map((block, idx) => {
              // Update lastHeading when we encounter a heading block
              if (block.type?.toLowerCase() === 'heading') {
                lastHeading = block.text || '';
              }

              return renderBlock(block, idx, {
                onVideoResolved: handleVideoResolved,
                previousHeading: lastHeading,
                mcqState,
                onMcqSelect,
                onMcqSubmit
              });
            });
          })()}</div>
      </section>
    </div>
  )
}

export default LessonPage
