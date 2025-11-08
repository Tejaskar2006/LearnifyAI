import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, UserPlus, UserRound } from 'lucide-react'
import AuthShell from '../../components/layout/AuthShell'
import useAuth from '../../hooks/useAuth'
import Spinner from '../../components/ui/Spinner'

const RegisterPage = () => {
  const { register, initializing } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)

    const result = await register(form)
    setSubmitting(false)

    if (result.success) {
      navigate('/', { replace: true })
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Spin up tailored courses in seconds"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <label className="block">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <UserRound className="h-4 w-4" />
              Full name
            </span>
            <input
              name="name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              placeholder="Alex Kumar"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Mail className="h-4 w-4" />
              Email
            </span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              placeholder="you@example.com"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Lock className="h-4 w-4" />
              Password
            </span>
            <input
              name="password"
              type="password"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-white placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              placeholder="Create a strong password"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || initializing}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {(submitting || initializing) ? <Spinner /> : <UserPlus className="h-4 w-4" />}
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-300">
        Already using Text-to-Learn?{' '}
        <Link to="/login" className="text-primary-300 hover:text-primary-200">
          Sign in here
        </Link>
      </p>
    </AuthShell>
  )
}

export default RegisterPage
