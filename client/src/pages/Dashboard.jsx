import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Compass, Download, Sparkles, Trash2 } from 'lucide-react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import toast from 'react-hot-toast'
import apiClient from '../services/apiClient'
import useAuth from '../hooks/useAuth'
import Spinner from '../components/ui/Spinner'
import { useProgress } from '../contexts/ProgressContext'
import { useBookmarks } from '../contexts/BookmarkContext'
import ProgressBar from '../components/ui/ProgressBar'
import BookmarkButton from '../components/ui/BookmarkButton'
import SearchComponent from '../components/ui/SearchComponent'

const DashboardPage = () => {
  const { token, user } = useAuth()
  const { getCourseProgress, getCourseCompletion } = useProgress()
  const { loadBookmarks } = useBookmarks()

  const [loading, setLoading] = useState(true)
  const [courses, setCourses] = useState([])
  const [courseProgress, setCourseProgress] = useState({})
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [downloadingCoursePdf, setDownloadingCoursePdf] = useState(null)

  // Load bookmarks on mount
  useEffect(() => {
    loadBookmarks()
  }, [loadBookmarks])

  // Load progress for all courses
  const loadCoursesProgress = async (coursesList) => {
    const progressMap = {}
    const currentUserId = user?._id || user?.id
    // Only load progress for user's own courses
    const userCourses = coursesList.filter(course => {
      if (!currentUserId || !course.creator) return true
      return course.creator.toString() === currentUserId.toString()
    })

    await Promise.allSettled(
      userCourses.map(async (course) => {
        try {
          const progress = await getCourseProgress(course._id)
          if (progress) {
            progressMap[course._id] = progress
          }
        } catch (_) {
          // Progress load failure shouldn't break the dashboard
        }
      })
    )
    setCourseProgress(progressMap)
  }

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await apiClient.get('/courses', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (data?.success) {
          const currentUserId = user?._id || user?.id
          const coursesData = (data.data || []).filter(course => {
            if (!currentUserId || !course.creator) return true
            return course.creator.toString() === currentUserId.toString()
          })
          setCourses(coursesData)
          // Load progress for user's courses
          await loadCoursesProgress(coursesData)
        }
      } catch (_) {
        // Toast is handled globally via interceptor
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [token, user, getCourseProgress])

  // Search handlers
  const handleSearch = (query, results) => {
    setSearchResults(results)
    setIsSearching(false)
  }

  const handleSearchStart = () => {
    setIsSearching(true)
  }

  const handleSearchClear = () => {
    setSearchResults(null)
    setIsSearching(false)
  }

  const handleDeleteCourse = async (courseId, courseTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${courseTitle}"? This action cannot be undone.`)) {
      return
    }

    try {
      const { data } = await apiClient.delete(`/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (data?.success) {
        setCourses(prev => prev.filter(course => course._id !== courseId))
        toast.success('Course deleted successfully')
      }
    } catch (error) {
      toast.error('Failed to delete course')
    }
  }

  const handleDownloadCoursePdf = async (courseId, courseTitle) => {
    if (downloadingCoursePdf === courseId) return

    setDownloadingCoursePdf(courseId)

    try {
      // Fetch full course data with all modules and lessons
      const { data } = await apiClient.get(`/courses/${courseId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })

      if (!data?.success || !data.data) {
        throw new Error('Failed to fetch course data')
      }

      const course = data.data

      // Create a temporary container for the course content
      const courseContainer = document.createElement('div')
      courseContainer.style.cssText = `
        width: 800px;
        padding: 40px;
        background-color: #ffffff;
        color: #000000;
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        line-height: 1.6;
      `

      // Course header
      courseContainer.innerHTML = `
        <div style="text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb;">
          <h1 style="font-size: 32px; font-weight: 800; color: #1e293b; margin: 0 0 16px 0;">${course.title}</h1>
          ${course.description ? `<p style="font-size: 16px; color: #374151; margin: 0; max-width: 600px; margin: 0 auto;">${course.description}</p>` : ''}
          <div style="margin-top: 16px; font-size: 14px; color: #6b7280;">
            <span>${course.modules?.length || 0} modules</span> • 
            <span>${course.modules?.reduce((total, mod) => total + (mod.lessons?.length || 0), 0) || 0} lessons</span>
            ${course.tags?.length ? ` • ${course.tags.join(' • ')}` : ''}
          </div>
        </div>
      `

      // Process each module
      for (const module of course.modules || []) {
        const moduleDiv = document.createElement('div')
        moduleDiv.style.cssText = `
          margin-bottom: 32px;
          page-break-inside: avoid;
        `

        moduleDiv.innerHTML = `
          <h2 style="font-size: 24px; font-weight: 700; color: #1e293b; margin: 24px 0 16px 0; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            Module ${module.order + 1}: ${module.title}
          </h2>
        `

        // Process each lesson in the module
        for (const lesson of module.lessons || []) {
          const lessonDiv = document.createElement('div')
          lessonDiv.style.cssText = `
            margin-bottom: 24px;
            page-break-inside: avoid;
          `

          lessonDiv.innerHTML = `
            <h3 style="font-size: 20px; font-weight: 700; color: #1e293b; margin: 20px 0 12px 0;">
              ${lesson.title}
            </h3>
          `

          // Add objectives if available
          if (lesson.objectives && lesson.objectives.length > 0) {
            lessonDiv.innerHTML += `
              <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">Learning Objectives:</div>
                <ul style="margin: 0; padding-left: 20px;">
                  ${lesson.objectives.map(obj => `<li style="font-size: 14px; color: #374151; margin-bottom: 4px;">${obj}</li>`).join('')}
                </ul>
              </div>
            `
          }

          // Process lesson content blocks
          if (lesson.content && lesson.content.length > 0) {
            for (const block of lesson.content) {
              if (block.type === 'heading') {
                lessonDiv.innerHTML += `<h4 style="font-size: 18px; font-weight: 600; color: #1e293b; margin: 16px 0 8px 0;">${block.text}</h4>`
              } else if (block.type === 'paragraph' || block.type === 'text') {
                lessonDiv.innerHTML += `<p style="font-size: 15px; color: #374151; margin: 8px 0; line-height: 1.6;">${block.text}</p>`
              } else if (block.type === 'code') {
                lessonDiv.innerHTML += `
                  <pre style="font-size: 13px; line-height: 1.5; margin: 16px 0; padding: 16px; border-radius: 8px; background-color: #f8fafc; border: 1px solid #e2e8f0; overflow-x: auto;">
                    <code style="font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace; color: #1e293b;">${block.text}</code>
                  </pre>
                `
              } else if (block.type === 'video') {
                const videoTitle = block.query || 'Video Content'
                const youtubeUrl = block.url ? (() => {
                  if (block.url.includes('youtube.com/embed/')) {
                    const videoId = block.url.split('youtube.com/embed/')[1]?.split('?')[0]
                    return videoId ? `https://www.youtube.com/watch?v=${videoId}` : ''
                  } else if (block.url.includes('youtu.be/')) {
                    const videoId = block.url.split('youtu.be/')[1]?.split('?')[0]
                    return videoId ? `https://www.youtube.com/watch?v=${videoId}` : ''
                  }
                  return block.url
                })() : ''

                lessonDiv.innerHTML += `
                  <div style="background-color: #f8fafc; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin: 16px 0; display: flex; flex-direction: column; align-items: center; gap: 8px;">
                    <div style="font-size: 24px;">🎥</div>
                    <div style="font-weight: 700; font-size: 16px; color: #1e293b; text-align: center;">${videoTitle}</div>
                    <div style="font-size: 14px; color: #64748b; text-align: center;">Watch this video for additional learning content</div>
                    ${youtubeUrl ? `<div style="font-size: 13px; color: #2563eb; font-weight: 600; word-break: break-all;">YouTube Link: ${youtubeUrl}</div>` : '<div style="font-size: 13px; color: #64748b;">Video link not available</div>'}
                  </div>
                `
              } else if (block.type === 'mcq') {
                lessonDiv.innerHTML += `
                  <div style="background-color: #f8fafc; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 16px 0;">
                    <div style="font-weight: 600; color: #1e293b; margin-bottom: 12px;">${block.question}</div>
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                      ${block.options?.map((option, idx) => {
                        const isCorrect = idx === block.answer
                        return `<div style="padding: 8px 12px; border-radius: 6px; border: 1px solid #d1d5db; background-color: ${isCorrect ? '#ecfdf5' : '#ffffff'}; color: ${isCorrect ? '#065f46' : '#374151'}; font-size: 14px;">
                          ${idx + 1}. ${option}
                        </div>`
                      }).join('') || ''}
                    </div>
                    ${block.explanation ? `<div style="margin-top: 12px; font-size: 13px; color: #6b7280;">Explanation: ${block.explanation}</div>` : ''}
                  </div>
                `
              } else if (block.type === 'list' || block.type === 'bullets') {
                lessonDiv.innerHTML += `
                  <ul style="margin: 16px 0; padding-left: 20px;">
                    ${block.items?.map(item => `<li style="font-size: 14px; color: #374151; margin-bottom: 4px;">${item}</li>`).join('') || ''}
                  </ul>
                `
              } else if (block.type === 'steps') {
                lessonDiv.innerHTML += `
                  <ol style="margin: 16px 0; padding-left: 20px;">
                    ${block.items?.map(item => `<li style="font-size: 14px; color: #374151; margin-bottom: 4px;">${item}</li>`).join('') || ''}
                  </ol>
                `
              } else if (block.type === 'quote') {
                lessonDiv.innerHTML += `<blockquote style="border-left: 4px solid #3b82f6; padding-left: 16px; margin: 16px 0; font-style: italic; color: #374151;">${block.text}</blockquote>`
              }
            }
          }

          moduleDiv.appendChild(lessonDiv)
        }

        courseContainer.appendChild(moduleDiv)
      }

      // Hide the container and add to DOM temporarily
      courseContainer.style.position = 'absolute'
      courseContainer.style.left = '-9999px'
      courseContainer.style.top = '-9999px'
      document.body.appendChild(courseContainer)

      // Generate PDF
      const canvas = await html2canvas(courseContainer, {
        backgroundColor: '#ffffff',
        scale: window.devicePixelRatio * 2,
        useCORS: true,
        allowTaint: true,
        width: courseContainer.scrollWidth,
        height: courseContainer.scrollHeight,
        windowWidth: courseContainer.scrollWidth,
        windowHeight: courseContainer.scrollHeight
      })

      // Remove from DOM
      document.body.removeChild(courseContainer)

      // Create PDF with multiple pages if needed
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()

      const imgData = canvas.toDataURL('image/png')
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const pageHeightPx = (pdfHeight / pdfWidth) * imgWidth

      let yPosition = 0
      let pageNumber = 1

      while (yPosition < imgHeight) {
        const pageCanvas = document.createElement('canvas')
        const pageCtx = pageCanvas.getContext('2d')
        pageCanvas.width = imgWidth
        pageCanvas.height = Math.min(pageHeightPx, imgHeight - yPosition)

        pageCtx.drawImage(
          canvas,
          0, yPosition, imgWidth, pageCanvas.height,
          0, 0, imgWidth, pageCanvas.height
        )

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
      pdf.save(`${courseTitle}.pdf`)
      toast.success('Course PDF downloaded successfully!')

    } catch (error) {
      console.error('Course PDF generation failed:', error)
      toast.error('Failed to generate course PDF')
    } finally {
      setDownloadingCoursePdf(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label="Fetching your courses" />
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <section className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-100 shadow-lg shadow-slate-950/50 backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Welcome back</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Let&rsquo;s design today&rsquo;s learning path</h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Generate AI-powered courses, enrich lessons with multimedia blocks, download as PDF or Hinglish audio, and share with your learners instantly.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-primary-500/60 bg-primary-500/10 px-4 py-3 text-sm font-semibold text-primary-100 transition hover:bg-primary-500/20"
          >
            <Sparkles className="h-4 w-4" />
            Start new course
          </Link>
        </div>
      </section>

      {/* Search Section */}
      <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/50 backdrop-blur">
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-white">Search & Discover</h2>
          <SearchComponent
            onResults={handleSearch}
            onSearch={handleSearch}
            placeholder="Search courses, lessons, or content..."
            className="max-w-2xl"
          />
          {searchResults && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-slate-300">
                  Search Results ({searchResults.counts.total})
                </h3>
                <button
                  onClick={handleSearchClear}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Clear results
                </button>
              </div>

              {/* Display search results */}
              {searchResults.counts.courses > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-slate-400 mb-2">Courses ({searchResults.counts.courses})</h4>
                  <div className="space-y-2">
                    {searchResults.results.courses.slice(0, 5).map(course => (
                      <Link
                        key={course._id}
                        to={`/courses/${course._id}`}
                        className="block p-3 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <div className="font-medium text-white">{course.title}</div>
                        <div className="text-sm text-slate-400">{course.description}</div>
                        {course.tags && (
                          <div className="flex gap-1 mt-1">
                            {course.tags.slice(0, 3).map(tag => (
                              <span key={tag} className="text-xs bg-slate-700 px-2 py-1 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.counts.lessons > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-2">Lessons ({searchResults.counts.lessons})</h4>
                  <div className="space-y-2">
                    {searchResults.results.lessons.slice(0, 5).map(lesson => (
                      <Link
                        key={lesson._id}
                        to={`/lessons/${lesson._id}`}
                        className="block p-3 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <div className="font-medium text-white">{lesson.title}</div>
                        <div className="text-sm text-slate-400">
                          {lesson.courseTitle} → {lesson.moduleTitle}
                        </div>
                        {lesson.snippet && (
                          <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {lesson.snippet}
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section>
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent courses</h2>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Generated</p>
        </header>

        {courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/10 bg-white/5 p-12 text-center text-slate-400">
            <Compass className="h-10 w-10" />
            <div>
              <p className="text-sm font-semibold text-white">No courses just yet</p>
              <p className="text-xs text-slate-400">Kickstart your journey by generating a new curriculum.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => {
              const progress = courseProgress[course._id]
              const completionPercentage = progress ? getCourseCompletion(progress) : 0

              return (
                <div key={course._id} className="group relative">
                  <Link
                    to={`/courses/${course._id}`}
                    className="flex h-full flex-col justify-between rounded-2xl border border-white/5 bg-white/10 p-6 text-white shadow-lg shadow-slate-950/40 transition hover:border-primary-500/40 hover:bg-primary-500/10"
                  >
                    <div className="space-y-3">
                      <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-primary-200">
                        <CalendarClock className="h-4 w-4" />
                        {new Date(course.createdAt).toLocaleDateString()}
                      </p>
                      <h3 className="text-xl font-semibold text-white">{course.title}</h3>
                      <p className="text-sm text-slate-200 line-clamp-3">{course.description}</p>

                      {/* Progress Bar */}
                      {progress && (
                        <div className="space-y-2">
                          <ProgressBar
                            progress={completionPercentage}
                            size="sm"
                            variant="primary"
                            className="w-full"
                          />
                          <div className="flex justify-between text-xs text-slate-400">
                            <span>{progress.completedLessons} of {progress.totalLessons} lessons</span>
                            <span>{completionPercentage.toFixed(0)}% complete</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between text-xs text-slate-300">
                      <span>{course.modules?.length || 0} modules</span>
                      <span>{course.tags?.slice(0, 3).join(', ')}</span>
                    </div>
                  </Link>

                  {/* Action Buttons */}
                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    <BookmarkButton
                      itemType="course"
                      itemId={course._id}
                      itemData={{
                        title: course.title,
                        description: course.description,
                        tags: course.tags
                      }}
                      size="sm"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />

                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleDownloadCoursePdf(course._id, course.title)
                      }}
                      disabled={downloadingCoursePdf === course._id}
                      className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2 text-blue-400 opacity-0 transition-all hover:border-blue-400 hover:bg-blue-500/20 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Download course PDF"
                    >
                      {downloadingCoursePdf === course._id ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-transparent"></div>
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleDeleteCourse(course._id, course.title)
                      }}
                      className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 opacity-0 transition-all hover:border-red-400 hover:bg-red-500/20 group-hover:opacity-100"
                      title="Delete course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default DashboardPage;
