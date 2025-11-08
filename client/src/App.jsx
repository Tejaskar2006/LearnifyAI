import { Navigate, Route, Routes } from 'react-router-dom'
import { useState, useEffect } from 'react'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/auth/Login'
import RegisterPage from './pages/auth/Register'
import DashboardPage from './pages/Dashboard'
import CourseDetailPage from './pages/CourseDetail'
import LessonPage from './pages/LessonPage'
import ProfilePage from './pages/ProfilePage'
import AnalyticsPage from './pages/AnalyticsPage'
import AchievementsPage from './pages/AchievementsPage'
import SettingsPage from './pages/SettingsPage'
import BookmarksPage from './pages/BookmarksPage'
import NotFoundPage from './pages/NotFound'
import { ProgressProvider } from './contexts/ProgressContext.jsx'
import { BookmarkProvider } from './contexts/BookmarkContext.jsx'
import StartupSplash from './components/ui/StartupSplash'

function App() {
  const [showStartup, setShowStartup] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setShowStartup(false), 4100)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      {showStartup && <StartupSplash minDuration={4000} />}
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/"
        element={(
          <ProtectedRoute>
            <ProgressProvider>
              <BookmarkProvider>
                <AppLayout />
              </BookmarkProvider>
            </ProgressProvider>
          </ProtectedRoute>
        )}
      >
        <Route index element={<DashboardPage />} />
        <Route path="courses/:courseId" element={<CourseDetailPage />} />
        <Route path="lessons/:lessonId" element={<LessonPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="bookmarks" element={<BookmarksPage />} />
      </Route>

      <Route path="/not-found" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/not-found" replace />} />
    </Routes>
    </>
  )
}

export default App
