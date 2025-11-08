import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import toast from 'react-hot-toast'
import apiClient from '../services/apiClient'

const AuthContext = createContext(null)

const STORAGE_KEY = 'learnify_token'

const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  const applyToken = useCallback((nextToken) => {
    setToken(nextToken)
    if (nextToken) {
      localStorage.setItem(STORAGE_KEY, nextToken)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const fetchProfile = useCallback(async () => {
    if (!token) {
      setUser(null)
      setInitializing(false)
      return
    }

    try {
      const { data } = await apiClient.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (data?.success) {
        setUser(data.data)
      } else {
        applyToken('')
        setUser(null)
      }
    } catch (error) {
      applyToken('')
      setUser(null)
    } finally {
      setInitializing(false)
    }
  }, [token, applyToken])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  useEffect(() => {
    const interceptor = apiClient.interceptors.request.use((config) => {
      if (token) {
        // eslint-disable-next-line no-param-reassign
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })

    return () => {
      apiClient.interceptors.request.eject(interceptor)
    }
  }, [token])

  const login = useCallback(async (payload) => {
    try {
      const { data } = await apiClient.post('/auth/login', payload)
      if (data?.success) {
        const nextToken = data.data?.token
        applyToken(nextToken)
        setUser(data.data?.user)
        toast.success('Welcome back!')
        return { success: true }
      }
      return { success: false, message: data?.message || 'Login failed' }
    } catch (error) {
      const message = error?.response?.data?.message || 'Login failed'
      toast.error(message)
      return { success: false, message }
    }
  }, [applyToken])

  const register = useCallback(async (payload) => {
    try {
      const { data } = await apiClient.post('/auth/register', payload)
      if (data?.success) {
        const nextToken = data.data?.token
        applyToken(nextToken)
        setUser(data.data?.user)
        toast.success('Account created')
        return { success: true }
      }
      return { success: false, message: data?.message || 'Registration failed' }
    } catch (error) {
      const message = error?.response?.data?.message || 'Registration failed'
      toast.error(message)
      return { success: false, message }
    }
  }, [applyToken])

  const logout = useCallback(() => {
    applyToken('')
    setUser(null)
  }, [applyToken])

  const updateProfile = useCallback(async (payload = {}) => {
    try {
      const { data } = await apiClient.put('/auth/me', payload)
      if (data?.success) {
        const nextToken = data.data?.token
        const nextUser = data.data?.user
        if (nextToken) {
          applyToken(nextToken)
        }
        if (nextUser) {
          setUser(nextUser)
        }
        toast.success('Profile updated')
        return { success: true, user: nextUser }
      }
      const message = data?.message || 'Failed to update profile'
      toast.error(message)
      return { success: false, message }
    } catch (error) {
      const message = error?.response?.data?.message || 'Failed to update profile'
      toast.error(message)
      return { success: false, message }
    }
  }, [applyToken])

  const changePassword = useCallback(async (payload = {}) => {
    try {
      const { data } = await apiClient.post('/auth/me/password', payload)
      if (data?.success) {
        toast.success('Password updated')
        return { success: true }
      }
      const message = data?.message || 'Failed to update password'
      toast.error(message)
      return { success: false, message }
    } catch (error) {
      const message = error?.response?.data?.message || 'Failed to update password'
      toast.error(message)
      return { success: false, message }
    }
  }, [])

  const value = useMemo(() => ({
    token,
    user,
    initializing,
    login,
    register,
    logout,
    refreshProfile: fetchProfile,
    updateProfile,
    changePassword
  }), [token, user, initializing, login, register, logout, fetchProfile, updateProfile, changePassword])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired
}

export { AuthContext, AuthProvider }
