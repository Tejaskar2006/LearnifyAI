import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

const AuthShell = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-500/20 text-primary-400">
              <GraduationCap className="h-6 w-6" />
            </span>
            LearnifyAI
          </Link>
          <p className="text-sm text-slate-300">
            Empowering learners with AI-generated courses
          </p>
        </header>

        <main className="mt-16 flex flex-1 items-center justify-center">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
            <div className="mb-8 space-y-1 text-center">
              <h1 className="text-3xl font-semibold text-white">{title}</h1>
              {subtitle ? (
                <p className="text-sm text-slate-300">{subtitle}</p>
              ) : null}
            </div>
            {children}
          </div>
        </main>

        <footer className="mt-20 flex items-center justify-between border-t border-white/10 pt-6 text-sm text-slate-400">
          <span>© {new Date().getFullYear()} LearnifyAI. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <a href="" target="_blank" rel="noreferrer" className="hover:text-primary-300">
              Google
            </a>
            <a href="" target="_blank" rel="noreferrer" className="hover:text-primary-300">
              LinkedIn
            </a>
            <a href="" target="_blank" rel="noreferrer" className="hover:text-primary-300">
              Apple
            </a>
            <a href="" target="_blank" rel="noreferrer" className="hover:text-primary-300">
              GitHub
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}

AuthShell.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired
}

export default AuthShell
