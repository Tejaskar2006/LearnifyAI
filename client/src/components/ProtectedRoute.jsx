import PropTypes from 'prop-types'
import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import SplashScreen from './ui/SplashScreen'
import LandingPage from '../pages/Landing'

const ProtectedRoute = ({ children }) => {
  const location = useLocation()
  const { token, user, initializing } = useAuth()

  if (initializing) {
    return <SplashScreen />
  }

  if (!token || !user) {
    // Show public landing when user is not authenticated
    return <LandingPage />
  }

  return children
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired
}

export default ProtectedRoute
