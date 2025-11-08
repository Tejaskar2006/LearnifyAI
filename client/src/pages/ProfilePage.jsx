import { useEffect, useMemo, useState } from 'react'
import { Calendar, Camera, Trash2, Mail, RefreshCw, ShieldCheck, Upload, UserCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Spinner from '../components/ui/Spinner'
import useAuth from '../hooks/useAuth'
import apiClient from '../services/apiClient'

const ProfilePage = () => {
  const { user, initializing, refreshProfile, updateProfile, changePassword } = useAuth()
  const [refreshing, setRefreshing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [profileForm, setProfileForm] = useState({ name: '', email: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [savingPassword, setSavingPassword] = useState(false)

  const joinedDate = useMemo(() => {
    if (!user?.createdAt) return null
    try {
      return new Date(user.createdAt).toLocaleDateString()
    } catch (error) {
      return null
    }
  }, [user?.createdAt])

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      email: user?.email || ''
    })
  }, [user?.name, user?.email])

  const handleRefresh = async () => {
    if (refreshing) return
    setRefreshing(true)
    try {
      await refreshProfile?.()
    } finally {
      setRefreshing(false)
    }
  }

  const handleProfileChange = (field) => (event) => {
    const value = event.target.value
    setProfileForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()
    if (savingProfile) return

    const trimmedName = profileForm.name.trim()
    const trimmedEmail = profileForm.email.trim()

    if (!trimmedEmail) {
      toast.error('Email is required')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      toast.error('Please enter a valid email address')
      return
    }

    setSavingProfile(true)
    try {
      const result = await updateProfile?.({ name: trimmedName, email: trimmedEmail })
      if (result?.success) {
        setProfileForm({
          name: result.user?.name || trimmedName,
          email: result.user?.email || trimmedEmail
        })
      }
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordChange = (field) => (event) => {
    const value = event.target.value
    setPasswordForm((prev) => ({ ...prev, [field]: value }))
  }

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()
    if (savingPassword) return

    const { currentPassword, newPassword, confirmPassword } = passwordForm

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill out all password fields')
      return
    }

    if (newPassword.length < 8) {
      toast.error('New password should be at least 8 characters long')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match')
      return
    }

    setSavingPassword(true)
    try {
      const result = await changePassword?.({ currentPassword, newPassword })
      if (result?.success) {
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      }
    } finally {
      setSavingPassword(false)
    }
  }

  const resetPreview = () => setAvatarPreview('')

  const handleAvatarSelected = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }

    const maxSize = 1024 * 1024 * 2 // 2MB
    if (file.size > maxSize) {
      toast.error('Image is too large. Please choose a file under 2MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setAvatarPreview(reader.result)
    }
    reader.onerror = () => {
      toast.error('Failed to read image file. Please try again.')
    }
    reader.readAsDataURL(file)
  }

  const handleUploadAvatar = async () => {
    if (!avatarPreview) {
      toast.error('Please select an image first.')
      return
    }

    if (uploading) return
    setUploading(true)

    try {
      const { data } = await apiClient.put('/auth/me/avatar', { avatar: avatarPreview })
      if (data?.success) {
        toast.success('Avatar updated')
        resetPreview()
        await refreshProfile?.()
      } else {
        toast.error(data?.message || 'Failed to update avatar')
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Failed to update avatar'
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveAvatar = async () => {
    if (uploading) return
    setUploading(true)
    try {
      const { data } = await apiClient.put('/auth/me/avatar', { avatar: '' })
      if (data?.success) {
        toast.success('Avatar removed')
        await refreshProfile?.()
      } else {
        toast.error(data?.message || 'Failed to remove avatar')
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Failed to remove avatar'
      toast.error(message)
    } finally {
      setUploading(false)
      resetPreview()
    }
  }

  if (initializing && !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label="Loading profile" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-slate-300">
        <UserCircle2 className="mx-auto mb-4 h-12 w-12" />
        <p className="text-lg font-semibold text-white">Profile unavailable</p>
        <p className="mt-2 text-sm text-slate-400">Please refresh or sign in again to load your profile information.</p>
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-primary-400 hover:text-primary-200"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Retry loading profile
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-lg shadow-slate-950/50 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-3xl border border-white/10 bg-primary-500/10">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar preview" className="h-full w-full object-cover" />
            ) : user.avatar ? (
              <img src={user.avatar} alt="User avatar" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-primary-200">
                {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
            )}

            <label
              htmlFor="avatar-upload"
              className="absolute bottom-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-950/80 text-slate-200 transition hover:bg-primary-500 hover:text-white"
            >
              <Camera className="h-4 w-4" />
            </label>
            <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarSelected} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Account</p>
            <h1 className="text-3xl font-semibold text-white">{user.name || 'Your profile'}</h1>
            <p className="text-sm text-slate-300">Manage your creator profile and account information.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-500/60 bg-primary-500/10 px-4 py-2 text-sm font-medium text-primary-200 transition hover:bg-primary-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={refreshing || uploading}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh profile
          </button>
          <button
            type="button"
            onClick={handleUploadAvatar}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-primary-400 hover:text-primary-200 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!avatarPreview || uploading}
          >
            <Upload className={`h-4 w-4 ${uploading && avatarPreview ? 'animate-pulse' : ''}`} />
            {uploading ? 'Saving avatar...' : 'Save avatar'}
          </button>
          {(user.avatar || avatarPreview) && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-400 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={uploading}
            >
              <Trash2 className="h-4 w-4" />
              Remove avatar
            </button>
          )}
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)]">
        <form
          onSubmit={handleProfileSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40"
          noValidate
        >
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-white">Profile information</h2>
            <p className="text-sm text-slate-300">Update your name and contact email. These details are shown throughout your workspace.</p>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Name</span>
              <div className="relative">
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={handleProfileChange('name')}
                  placeholder="Your display name"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
                  autoComplete="name"
                  disabled={savingProfile || uploading}
                />
                <UserCircle2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </label>

            <label className="block space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Email</span>
              <div className="relative">
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={handleProfileChange('email')}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
                  autoComplete="email"
                  disabled={savingProfile || uploading}
                />
                <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary-500/60 bg-primary-500/10 px-4 py-2 text-sm font-semibold text-primary-200 transition hover:bg-primary-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={savingProfile || uploading}
            >
              {savingProfile ? 'Saving...' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={() => setProfileForm({ name: user?.name || '', email: user?.email || '' })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-primary-400 hover:text-primary-200 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={savingProfile || uploading}
            >
              Reset
            </button>
          </div>

          <div className="rounded-2xl border border-white/5 bg-slate-950/30 p-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary-200" />
              <span>Member since {joinedDate || 'an unknown date'}</span>
            </div>
          </div>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40"
          noValidate
        >
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-white">Account security</h2>
            <p className="text-sm text-slate-300">Change your password regularly to keep your AI courses safe.</p>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Current password</span>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange('currentPassword')}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter current password"
                autoComplete="current-password"
                disabled={savingPassword}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">New password</span>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange('newPassword')}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                disabled={savingPassword}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Confirm password</span>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange('confirmPassword')}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Re-enter new password"
                autoComplete="new-password"
                minLength={8}
                disabled={savingPassword}
              />
            </label>
          </div>

          <div className="space-y-3 text-xs text-slate-400">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-300" />
              <p>Use a strong password with a mix of letters, numbers and symbols. Avoid reusing passwords across different services.</p>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200 transition hover:border-red-400 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={savingPassword}
          >
            {savingPassword ? 'Updating password...' : 'Update password'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default ProfilePage
