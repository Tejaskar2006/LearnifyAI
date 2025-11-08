import PropTypes from 'prop-types'
import { BookOpen, Sparkles } from 'lucide-react'

const SplashScreen = ({ label = 'Loading your workspace' }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-16 w-16 animate-pulse rounded-2xl bg-primary-500/20 ring-1 ring-primary-500/30" />
          <BookOpen className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-primary-300" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Sparkles className="h-4 w-4 text-primary-300" />
          {label}
        </div>
      </div>
    </div>
  )
}

SplashScreen.propTypes = {
  label: PropTypes.string
}

export default SplashScreen
