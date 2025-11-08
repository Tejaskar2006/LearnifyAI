import { Settings, Bell, Shield, Palette, Globe } from 'lucide-react'

const SettingsPage = () => {
  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-lg shadow-slate-950/50">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-500/15 text-3xl font-semibold text-primary-200">
            <Settings className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Settings</p>
            <h1 className="text-3xl font-semibold text-white">Account Settings</h1>
            <p className="text-sm text-slate-300">Customize your learning experience and account preferences.</p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Notifications</h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Course reminders</span>
                <input type="checkbox" className="rounded border-slate-600" defaultChecked />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Weekly progress reports</span>
                <input type="checkbox" className="rounded border-slate-600" defaultChecked />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Achievement notifications</span>
                <input type="checkbox" className="rounded border-slate-600" defaultChecked />
              </label>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="h-5 w-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">Privacy & Security</h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Profile visibility</span>
                <select className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-sm">
                  <option>Public</option>
                  <option>Friends only</option>
                  <option>Private</option>
                </select>
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Two-factor authentication</span>
                <input type="checkbox" className="rounded border-slate-600" />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
            <div className="flex items-center gap-3 mb-4">
              <Palette className="h-5 w-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Appearance</h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Theme</span>
                <select className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-sm">
                  <option>Dark</option>
                  <option>Light</option>
                  <option>System</option>
                </select>
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Font size</span>
                <select className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-sm">
                  <option>Small</option>
                  <option>Medium</option>
                  <option>Large</option>
                </select>
              </label>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="h-5 w-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">Language & Region</h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Language</span>
                <select className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-sm">
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Timezone</span>
                <select className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-sm">
                  <option>UTC-8 (PST)</option>
                  <option>UTC-5 (EST)</option>
                  <option>UTC+0 (GMT)</option>
                  <option>UTC+1 (CET)</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
