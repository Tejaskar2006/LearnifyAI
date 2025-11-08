import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, BookMarked, BookOpen, PlayCircle, Trash2, CheckCircle, Circle } from 'lucide-react'
import toast from 'react-hot-toast'
import apiClient from '../services/apiClient'
import Spinner from '../components/ui/Spinner'
import useAuth from '../hooks/useAuth'
import { useProgress } from '../contexts/ProgressContext'
import { useBookmarks } from '../contexts/BookmarkContext'
import ProgressBar from '../components/ui/ProgressBar'
import BookmarkButton from '../components/ui/BookmarkButton'

const CourseDetailPage = () => {
  const { courseId } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const { getCourseProgress, isLessonCompleted, getCourseCompletion } = useProgress()
  const { loadBookmarks } = useBookmarks()

  const [loading, setLoading] = useState(true)
  const [course, setCourse] = useState(null)
  const [courseProgress, setCourseProgress] = useState(null)

  // Load bookmarks on mount
  useEffect(() => {
    loadBookmarks()
  }, [loadBookmarks])

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true)
      try {
        const { data } = await apiClient.get(`/courses/${courseId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        if (data?.success) {
          setCourse(data.data)
          // Load course progress
          try {
            const progress = await getCourseProgress(courseId)
            setCourseProgress(progress)
          } catch (error) {
            console.error('Failed to load course progress:', error)
          }
        }
      } catch (_) {
        // handled by interceptor toast
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [courseId, token, getCourseProgress])

  const handleDeleteCourse = async () => {
    if (!window.confirm(`Are you sure you want to delete "${course.title}"? This action cannot be undone.`)) {
      return
    }

    try {
      const { data } = await apiClient.delete(`/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (data?.success) {
        toast.success('Course deleted successfully')
        navigate('/')
      }
    } catch (error) {
      toast.error('Failed to delete course')
    }
  }

  const lessonsCount = useMemo(() => {
    if (!course?.modules) return 0
    return course.modules.reduce((total, mod) => total + (mod.lessons?.length || 0), 0)
  }, [course])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label="Loading course" />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-slate-300">
        <BookMarked className="mx-auto mb-4 h-10 w-10" />
        <p className="text-lg font-semibold text-white">Course not found</p>
        <p className="mt-2 text-sm text-slate-400">Try generating a new course or return to the dashboard.</p>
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
    <div className="space-y-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-lg shadow-slate-950/50">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-primary-200">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <div className="flex items-center gap-2">
            <BookmarkButton
              itemType="course"
              itemId={courseId}
              itemData={{
                title: course.title,
                description: course.description,
                tags: course.tags
              }}
              size="sm"
              variant="ghost"
            />
            <button
              onClick={handleDeleteCourse}
              className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400 hover:border-red-400 hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete Course
            </button>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.4em] text-primary-200">
            <BookOpen className="h-4 w-4" />
            AI Powered Course
          </p>
          <h1 className="text-3xl font-semibold text-white">{course.title}</h1>
          {course.description ? (
            <p className="max-w-3xl text-sm text-slate-200">{course.description}</p>
          ) : null}

          {/* Course Progress */}
          {courseProgress && (
            <div className="space-y-2">
              <ProgressBar
                progress={getCourseCompletion(courseProgress)}
                size="md"
                variant="primary"
                className="w-full max-w-md"
              />
              <div className="flex justify-between text-xs text-slate-400">
                <span>Course Progress</span>
                <span>{courseProgress.completedLessons} of {courseProgress.totalLessons} lessons completed</span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 text-xs text-slate-300">
            <span>{course.modules?.length || 0} modules</span>
            <span>{lessonsCount} lessons</span>
            {Array.isArray(course.tags) && course.tags.length > 0 ? (
              <span>{course.tags.join(' · ')}</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {course.modules?.map((module) => {
          // Find module progress
          const moduleProgress = courseProgress?.moduleProgress?.find(mp => mp.moduleId === module._id)

          return (
            <section key={module._id} className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
              <header className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">{module.title}</h2>
                <div className="flex items-center gap-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                    {module.lessons?.length || 0} lessons
                  </p>
                  {moduleProgress && (
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        progress={moduleProgress.completionPercentage}
                        size="sm"
                        variant="success"
                        className="w-24"
                      />
                      <span className="text-xs text-slate-400">
                        {moduleProgress.completedLessons}/{moduleProgress.totalLessons}
                      </span>
                    </div>
                  )}
                </div>
              </header>

              <ul className="space-y-3">
                {module.lessons?.map((lesson, idx) => {
                  const isCompleted = isLessonCompleted(lesson._id)

                  return (
                    <li key={lesson._id}>
                      <Link
                        to={`/lessons/${lesson._id}`}
                        className="group flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4 text-sm text-slate-200 transition hover:border-primary-400 hover:bg-primary-500/10 hover:text-white"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-semibold ${
                            isCompleted
                              ? 'bg-emerald-500/20 text-emerald-200'
                              : 'bg-primary-500/15 text-primary-200'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          <div>
                            <p className={`font-medium ${isCompleted ? 'text-emerald-200' : 'text-white'}`}>
                              {lesson.title}
                            </p>
                            <p className="text-xs text-slate-400">
                              {lesson.objectives?.[0] || 'Tap to explore lesson insights'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isCompleted && (
                            <span className="text-xs text-emerald-400 font-medium">Completed</span>
                          )}
                          <PlayCircle className="h-5 w-5 text-slate-400 transition group-hover:text-primary-200" />
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export default CourseDetailPage
