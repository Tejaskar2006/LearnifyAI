import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BarChart3, BookOpen, LogOut, Menu, PlusCircle, User, Settings, Bell, HelpCircle, FileText, Award } from 'lucide-react'
import PropTypes from 'prop-types'
import useAuth from '../../hooks/useAuth'
import CourseGeneratorModal from '../modals/CourseGeneratorModal'

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    icon: BarChart3
  },
  {
    to: '/bookmarks',
    label: 'Bookmarks',
    icon: BookOpen
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: User
  }
]

const SidebarLink = ({ to, label, icon: Icon }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      `group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${isActive
        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
      }`
    }
  >
    <Icon className="h-4 w-4" />
    {label}
  </NavLink>
)

SidebarLink.propTypes = {
  to: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired
}

const AppLayout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showGenerator, setShowGenerator] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const userInitial = (user?.name?.[0] || user?.email?.[0] || 'U').toUpperCase()
  const userAvatar = user?.avatar

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72 transform border-r border-white/10 bg-slate-950/95 backdrop-blur transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex h-full flex-col gap-6 p-6">
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-500/20 text-primary-400">
              <BookOpen className="h-6 w-6" />
            </span>
            Text-to-Learn
          </Link>

          <nav className="flex flex-1 flex-col gap-2">
            {navItems.map((item) => (
              <SidebarLink key={item.to} {...item} />
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setShowGenerator(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-400"
          >
            <PlusCircle className="h-4 w-4" />
            Generate course
          </button>

          <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-primary-500/10">
                {userAvatar ? (
                  <img src={userAvatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-lg font-semibold text-primary-200">{userInitial}</span>
                )}
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Signed in as</p>
                <p className="mt-1 text-sm font-semibold text-white">{user?.name || 'Creator'}</p>
                <p className="text-xs text-slate-400">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-red-500/40 hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Content */}
      <div className="flex flex-1 flex-col min-h-0">
        <header className="flex items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 py-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:border-primary-400 hover:text-primary-300 lg:hidden"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Text-to-Learn</p>
              <h2 className="text-lg font-semibold text-white">AI Course Studio</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-primary-400 hover:text-primary-200"
            >
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary-500/15">
                {userAvatar ? (
                  <img src={userAvatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm font-semibold text-primary-200">{userInitial}</span>
                )}
              </span>
              <span className="hidden sm:block">Profile</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowGenerator(true)}
              className="hidden items-center gap-2 rounded-lg border border-primary-500/60 bg-primary-500/10 px-4 py-2 text-sm font-medium text-primary-200 transition hover:bg-primary-500/20 lg:flex"
            >
              <PlusCircle className="h-4 w-4" />
              New course
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-6 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {showGenerator && (
        <CourseGeneratorModal onClose={() => setShowGenerator(false)} />
      )}
    </div>
  )
}

export default AppLayout
