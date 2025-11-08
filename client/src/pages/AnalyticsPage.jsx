import { BarChart3, TrendingUp, Users, BookOpen, Clock, Award } from 'lucide-react'

const AnalyticsPage = () => {
  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-lg shadow-slate-950/50">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-500/15 text-3xl font-semibold text-primary-200">
            <BarChart3 className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Analytics</p>
            <h1 className="text-3xl font-semibold text-white">Course Analytics</h1>
            <p className="text-sm text-slate-300">Track your learning progress and course performance.</p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-emerald-400" />
            <h3 className="text-lg font-semibold text-white">Learning Progress</h3>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-400">78%</p>
          <p className="text-sm text-slate-400">Courses completed this month</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
          <div className="flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Active Courses</h3>
          </div>
          <p className="mt-3 text-2xl font-bold text-blue-400">12</p>
          <p className="text-sm text-slate-400">Courses in progress</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
          <div className="flex items-center gap-3">
            <Clock className="h-6 w-6 text-amber-400" />
            <h3 className="text-lg font-semibold text-white">Study Time</h3>
          </div>
          <p className="mt-3 text-2xl font-bold text-amber-400">45h</p>
          <p className="text-sm text-slate-400">Hours this week</p>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
        <h2 className="text-xl font-semibold text-white mb-4">Coming Soon</h2>
        <p className="text-slate-300">Detailed analytics, progress charts, and performance insights will be available here.</p>
      </div>
    </div>
  )
}

export default AnalyticsPage
