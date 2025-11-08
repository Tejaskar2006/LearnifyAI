import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

const NotFoundPage = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/5 p-12 text-center text-slate-200">
      <Compass className="h-12 w-12 text-primary-300" />
      <div>
        <p className="text-lg font-semibold text-white">Page not found</p>
        <p className="mt-2 text-sm text-slate-400">We couldn&rsquo;t find what you were looking for, but you can head back to your courses.</p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 hover:border-primary-400 hover:text-primary-200"
      >
        Return home
      </Link>
    </div>
  )
}

export default NotFoundPage
