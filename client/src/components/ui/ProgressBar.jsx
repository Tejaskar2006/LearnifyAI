import PropTypes from 'prop-types'
import { cn } from '../../utils/cn'

const ProgressBar = ({
  progress,
  size = 'md',
  variant = 'primary',
  showPercentage = true,
  className,
  ...props
}) => {
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-4'
  }

  const variantClasses = {
    primary: 'bg-primary-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    error: 'bg-red-500',
    info: 'bg-blue-500'
  }

  const clampedProgress = Math.min(Math.max(progress, 0), 100)

  return (
    <div className={cn('w-full', className)} {...props}>
      <div className={cn(
        'w-full bg-slate-200 rounded-full overflow-hidden',
        sizeClasses[size]
      )}>
        <div
          className={cn(
            'h-full transition-all duration-300 ease-out rounded-full',
            variantClasses[variant]
          )}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
      {showPercentage && (
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-slate-500">
            {clampedProgress.toFixed(0)}% complete
          </span>
        </div>
      )}
    </div>
  )
}

ProgressBar.propTypes = {
  progress: PropTypes.number.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  variant: PropTypes.oneOf(['primary', 'success', 'warning', 'error', 'info']),
  showPercentage: PropTypes.bool,
  className: PropTypes.string
}

export default ProgressBar
