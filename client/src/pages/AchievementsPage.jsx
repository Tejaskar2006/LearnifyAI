import { Award, Trophy, Star, Target } from 'lucide-react'

const AchievementsPage = () => {
  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-lg shadow-slate-950/50">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-500/15 text-3xl font-semibold text-primary-200">
            <Award className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-primary-200">Achievements</p>
            <h1 className="text-3xl font-semibold text-white">Your Achievements</h1>
            <p className="text-sm text-slate-300">Celebrate your learning milestones and accomplishments.</p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="h-6 w-6 text-yellow-400" />
            <h3 className="text-lg font-semibold text-white">First Course Completed</h3>
          </div>
          <p className="text-slate-300">Completed your first AI-generated course!</p>
          <div className="mt-3 flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm text-slate-400">Earned 2 weeks ago</span>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
          <div className="flex items-center gap-3 mb-4">
            <Target className="h-6 w-6 text-emerald-400" />
            <h3 className="text-lg font-semibold text-white">Streak Master</h3>
          </div>
          <p className="text-slate-300">7-day learning streak achieved!</p>
          <div className="mt-3 flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm text-slate-400">Earned today</span>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-slate-950/40">
        <h2 className="text-xl font-semibold text-white mb-4">Upcoming Achievements</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-700 bg-slate-800/50">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700">
              <BookOpen className="h-5 w-5 text-slate-400" />
            </div>
            <div>
              <p className="text-white font-medium">Course Creator</p>
              <p className="text-sm text-slate-400">Create your first custom course</p>
              <div className="mt-1 w-full bg-slate-700 rounded-full h-2">
                <div className="bg-primary-500 h-2 rounded-full w-1/4"></div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-700 bg-slate-800/50">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700">
              <Award className="h-5 w-5 text-slate-400" />
            </div>
            <div>
              <p className="text-white font-medium">Knowledge Seeker</p>
              <p className="text-sm text-slate-400">Complete 10 different courses</p>
              <div className="mt-1 w-full bg-slate-700 rounded-full h-2">
                <div className="bg-primary-500 h-2 rounded-full w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AchievementsPage
