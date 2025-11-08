import PropTypes from 'prop-types'
import { cn } from '../../utils/cn'

const SPINNER_SIZES = {
  xs: 'h-3 w-3',
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-10 w-10',
  '2xl': 'h-12 w-12'
}

const SPINNER_VARIANTS = {
  primary: 'text-primary-400',
  secondary: 'text-slate-400',
  white: 'text-white',
  dark: 'text-slate-900',
  success: 'text-emerald-500',
  warning: 'text-amber-500',
  error: 'text-red-500',
  info: 'text-blue-500'
}

const LABEL_SIZES = {
  xs: 'text-xs',
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-sm',
  xl: 'text-base',
  '2xl': 'text-lg'
}

const Spinner = ({
  size = 'md',
  variant = 'primary',
  label,
  className,
  showLabel = true,
  fullScreen = false,
  overlay = false,
  type = 'default'
}) => {
  const spinnerSize = SPINNER_SIZES[size] || SPINNER_SIZES.md
  const spinnerColor = SPINNER_VARIANTS[variant] || SPINNER_VARIANTS.primary
  const labelSize = LABEL_SIZES[size] || LABEL_SIZES.md

  const renderSpinner = () => {
    switch (type) {
      case 'dots':
        return (
          <div className={cn('flex space-x-1', spinnerColor)}>
            <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: '0ms' }} />
            <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: '150ms' }} />
            <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: '300ms' }} />
          </div>
        )

      case 'pulse':
        return (
          <div className={cn(spinnerSize, 'rounded-full border-4 border-current border-t-transparent animate-spin')} />
        )

      case 'bars':
        return (
          <div className="flex space-x-1">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn('w-1 bg-current animate-pulse')}
                style={{
                  height: `${12 + i * 4}px`,
                  animationDelay: `${i * 100}ms`
                }}
              />
            ))}
          </div>
        )

      case 'ring':
        return (
          <div className={cn(spinnerSize, 'rounded-full border-4 border-current border-t-transparent animate-spin')} />
        )

      case 'dual-ring':
        return (
          <div className={cn(spinnerSize, 'relative')}>
            <div className="absolute inset-0 rounded-full border-4 border-slate-200 border-t-primary-500 animate-spin" />
            <div className="absolute inset-1 rounded-full border-4 border-transparent border-t-slate-300 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
        )

      default:
        return (
          <svg
            className={cn(spinnerSize, 'animate-spin', spinnerColor)}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            role="img"
            aria-label="Loading spinner"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
        )
    }
  }

  const content = (
    <div className={cn(
      'flex flex-col items-center gap-3',
      fullScreen && 'min-h-screen justify-center',
      className
    )}>
      {renderSpinner()}
      {showLabel && label ? (
        <p className={cn(labelSize, 'font-medium text-slate-400 animate-pulse')}>
          {label}
        </p>
      ) : null}
    </div>
  )

  if (overlay) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm">
        {content}
      </div>
    )
  }

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950">
        {content}
      </div>
    )
  }

  return content
}

Spinner.propTypes = {
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl', '2xl']),
  variant: PropTypes.oneOf(['primary', 'secondary', 'white', 'dark', 'success', 'warning', 'error', 'info']),
  label: PropTypes.string,
  className: PropTypes.string,
  showLabel: PropTypes.bool,
  fullScreen: PropTypes.bool,
  overlay: PropTypes.bool,
  type: PropTypes.oneOf(['default', 'dots', 'pulse', 'bars', 'ring', 'dual-ring'])
}

export default Spinner
