import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import apiClient from '../services/apiClient'

const ProgressContext = createContext()

export const useProgress = () => {
  const context = useContext(ProgressContext)
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider')
  }
  return context
}

export const ProgressProvider = ({ children }) => {
  const [progressData, setProgressData] = useState({})
  const [loading, setLoading] = useState(false)

  // Update lesson progress (completed/incomplete)
  const updateLessonProgress = useCallback(async (lessonId, completed, timeSpent = 0, quizScore = null) => {
    try {
      setLoading(true)
      const response = await apiClient.put(`/progress/lesson/${lessonId}`, {
        completed,
        timeSpent,
        quizScore
      })

      if (response.data.success) {
        // Update local progress data
        setProgressData(prev => ({
          ...prev,
          [lessonId]: response.data.data
        }))
        return response.data.data
      }
    } catch (error) {
      console.error('Failed to update lesson progress:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  // Get course progress
  const getCourseProgress = useCallback(async (courseId) => {
    try {
      setLoading(true)
      const response = await apiClient.get(`/progress/course/${courseId}`)

      if (response.data.success) {
        const progress = response.data.data
        // Update local progress data with lesson progress
        const lessonProgressMap = {}
        progress.lessonProgress.forEach(lp => {
          lessonProgressMap[lp.lesson] = lp
        })
        setProgressData(prev => ({ ...prev, ...lessonProgressMap }))

        return progress
      }
    } catch (error) {
      console.error('Failed to get course progress:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  // Get user progress statistics
  const getUserProgressStats = useCallback(async () => {
    try {
      setLoading(true)
      const response = await apiClient.get('/progress/stats')

      if (response.data.success) {
        return response.data.data
      }
    } catch (error) {
      console.error('Failed to get user progress stats:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  // Check if lesson is completed
  const isLessonCompleted = useCallback((lessonId) => {
    return progressData[lessonId]?.completed || false
  }, [progressData])

  // Get lesson progress data
  const getLessonProgress = useCallback((lessonId) => {
    return progressData[lessonId] || null
  }, [progressData])

  // Calculate course completion percentage
  const getCourseCompletion = useCallback((courseProgress) => {
    if (!courseProgress) return 0
    return courseProgress.completionPercentage || 0
  }, [])

  // Calculate module completion percentage
  const getModuleCompletion = useCallback((moduleProgress) => {
    if (!moduleProgress) return 0
    return moduleProgress.completionPercentage || 0
  }, [])

  // Clear progress data (useful when switching courses)
  const clearProgressData = useCallback(() => {
    setProgressData({})
  }, [])

  const value = {
    progressData,
    loading,
    updateLessonProgress,
    getCourseProgress,
    getUserProgressStats,
    isLessonCompleted,
    getLessonProgress,
    getCourseCompletion,
    getModuleCompletion,
    clearProgressData
  }

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  )
}
