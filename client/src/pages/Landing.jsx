import { Link } from 'react-router-dom'
import { BookOpen, Sparkles, ArrowRight, CheckCircle2, Video, FileText, PencilLine, Gauge, ShieldCheck, Users, Quote, PlayCircle, MessageSquare, Star, Zap, Target } from 'lucide-react'
import useAuth from '../hooks/useAuth'

const Stat = ({ value, label, icon: Icon }) => (
  <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center hover:border-primary-400/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary-500/20">
    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/15 mb-4">
      <Icon className="h-6 w-6 text-primary-300" />
    </div>
    <div className="text-3xl font-bold text-white mb-1">{value}</div>
    <div className="text-sm text-slate-400">{label}</div>
  </div>
)

const Feature = ({ icon: Icon, title, desc, delay }) => (
  <div className={`rounded-3xl border border-white/10 bg-white/5 p-6 hover:border-primary-400/50 transition-all duration-500 hover:scale-105 hover:shadow-xl hover:shadow-primary-500/10 ${delay ? `animate-fade-in-up` : ''}`} style={{ animationDelay: `${delay}ms` }}>
    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-300">
      <Icon className="h-6 w-6" />
    </div>
    <div className="font-semibold text-white text-lg mb-2">{title}</div>
    <p className="text-slate-400 leading-relaxed">{desc}</p>
  </div>
)

const Step = ({ n, title, desc, delay }) => (
  <div className={`rounded-3xl border border-white/10 bg-white/5 p-6 relative overflow-hidden ${delay ? `animate-fade-in-up` : ''}`} style={{ animationDelay: `${delay}ms` }}>
    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500/0 via-primary-500/50 to-primary-500/0" />
    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-500/20 text-primary-200 font-bold text-lg">{n}</div>
    <div className="font-semibold text-white text-lg mb-2">{title}</div>
    <p className="text-slate-400">{desc}</p>
  </div>
)

const Testimonial = ({ text, author, role, delay }) => (
  <div className={`rounded-3xl border border-white/10 bg-white/5 p-6 hover:border-primary-400/50 transition-all duration-300 ${delay ? `animate-fade-in-up` : ''}`} style={{ animationDelay: `${delay}ms` }}>
    <Quote className="mb-3 h-6 w-6 text-primary-400" />
    <p className="text-slate-200 mb-4 leading-relaxed">"{text}"</p>
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 rounded-full bg-primary-500/20 flex items-center justify-center">
        <span className="text-primary-200 font-semibold">{author[0]}</span>
      </div>
      <div>
        <div className="font-medium text-white">{author}</div>
        <div className="text-sm text-slate-400">{role}</div>
      </div>
    </div>
  </div>
)

const FAQ = ({ q, a, delay }) => (
  <details className={`rounded-3xl border border-white/10 bg-white/5 p-5 hover:border-primary-400/50 transition-all duration-300 ${delay ? `animate-fade-in-up` : ''}`} style={{ animationDelay: `${delay}ms` }}>
    <summary className="cursor-pointer list-none text-lg font-semibold text-white hover:text-primary-200 transition-colors">{q}</summary>
    <p className="mt-3 text-slate-300 leading-relaxed">{a}</p>
  </details>
)

const LandingPage = () => {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden relative">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-300 shadow-lg shadow-primary-500/20">
            <BookOpen className="h-6 w-6" />
          </span>
          <span className="text-lg font-semibold tracking-wide">LearnifyAI</span>
        </div>
        <nav className="flex items-center gap-3">
          {user ? (
            <Link
              to="/"
              className="rounded-2xl border border-primary-500/60 bg-primary-500/10 px-5 py-2 text-sm font-semibold text-primary-200 transition-all hover:bg-primary-500/20 hover:scale-105 shadow-lg shadow-primary-500/20"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-2xl border border-white/10 px-5 py-2 text-sm font-medium text-slate-200 transition-all hover:border-primary-400 hover:text-primary-200 hover:scale-105"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-2xl bg-primary-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-all hover:bg-primary-400 hover:scale-105"
              >
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pt-8 pb-16 animate-fade-in-up">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-primary-500/40 bg-primary-500/10 px-4 py-2 text-sm font-semibold text-primary-200 shadow-lg shadow-primary-500/20">
              <Sparkles className="h-4 w-4" />
              AI Course Studio
              <Zap className="h-4 w-4" />
            </div>
            <h1 className="text-5xl font-bold leading-tight text-white sm:text-6xl bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Create AI‑generated courses in seconds
            </h1>
            <p className="max-w-xl text-lg text-slate-300 leading-relaxed">
              Turn any topic into a complete learning journey with modules, lessons, videos, quizzes, progress tracking, and PDFs.
            </p>
            <ul className="space-y-3 text-slate-300">
              <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400" /> One‑click course outlines tailored to your topic</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400" /> Auto‑enriched lessons with videos and MCQs</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400" /> Export to PDF and track learner progress</li>
            </ul>
            <div className="flex flex-wrap gap-4">
              {user ? (
                <Link
                  to="/"
                  className="inline-flex items-center gap-3 rounded-2xl bg-primary-500 px-6 py-4 text-lg font-semibold text-white shadow-xl shadow-primary-500/30 transition-all hover:bg-primary-400 hover:scale-105 hover:shadow-2xl"
                >
                  Go to dashboard
                  <ArrowRight className="h-5 w-5" />
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 rounded-2xl bg-primary-500 px-6 py-4 text-lg font-semibold text-white shadow-xl shadow-primary-500/30 transition-all hover:bg-primary-400 hover:scale-105 hover:shadow-2xl"
                >
                  Get started free
                  <ArrowRight className="h-5 w-5" />
                </Link>
              )}
              <Link
                to="/login"
                className="inline-flex items-center gap-3 rounded-2xl border border-white/10 px-6 py-4 text-lg font-medium text-slate-200 transition-all hover:border-primary-400 hover:text-primary-200 hover:scale-105"
              >
                Live demo
                <PlayCircle className="h-5 w-5" />
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/50 hover:border-primary-400/50 transition-all duration-500 hover:scale-105">
            <div className="aspect-video rounded-2xl border border-white/10 bg-gradient-to-br from-slate-950 to-slate-900 shadow-inner" />
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="h-20 rounded-2xl border border-white/10 bg-slate-950/60 shadow-lg" />
              <div className="h-20 rounded-2xl border border-white/10 bg-slate-950/60 shadow-lg" />
              <div className="h-20 rounded-2xl border border-white/10 bg-slate-950/60 shadow-lg" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-16 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Stat value="3k+" label="Courses generated" icon={BookOpen} />
          <Stat value="12k+" label="Lessons created" icon={FileText} />
          <Stat value="98%" label="Creator satisfaction" icon={Star} />
          <Stat value="2min" label="Avg. time to syllabus" icon={Zap} />
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto max-w-6xl space-y-8 px-6 py-16 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
        <h2 className="text-center text-3xl font-bold text-white">Everything you need to teach brilliantly</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Video} title="Video enrichment" desc="Auto‑suggest embeddable YouTube content for each section." delay={500} />
          <Feature icon={FileText} title="PDF export" desc="Share printable study packs with one click." delay={600} />
          <Feature icon={PencilLine} title="MCQ builder" desc="Assess learners with instant feedback explanations." delay={700} />
          <Feature icon={Gauge} title="Progress tracking" desc="See completion across modules and lessons at a glance." delay={800} />
          <Feature icon={ShieldCheck} title="Secure" desc="Auth‑guarded studio with best‑practice policies." delay={900} />
          <Feature icon={Users} title="Designed for teams" desc="Collaborate on courses and share with your learners." delay={1000} />
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 mx-auto max-w-6xl space-y-8 px-6 py-16 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
        <h2 className="text-center text-3xl font-bold text-white">How it works</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <Step n={1} title="Describe your topic" desc="Paste a prompt and choose audience & tone." delay={700} />
          <Step n={2} title="Review outline" desc="We craft modules and lesson titles automatically." delay={800} />
          <Step n={3} title="Enrich & share" desc="Add videos, MCQs and download as PDF." delay={900} />
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 mx-auto max-w-6xl space-y-8 px-6 py-16 animate-fade-in-up" style={{ animationDelay: '800ms' }}>
        <h2 className="text-center text-3xl font-bold text-white">Loved by creators</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <Testimonial text="I launched a 6‑module course in an afternoon." author="Aarav P." role="Bootcamp Instructor" delay={900} />
          <Testimonial text="Video suggestions saved me hours of searching." author="Mira S." role="CS Lecturer" delay={1000} />
          <Testimonial text="My students adore the auto‑generated quizzes." author="Dev K." role="Tutor" delay={1100} />
        </div>
      </section>

      {/* FAQ */}
      <section className="relative z-10 mx-auto max-w-4xl space-y-4 px-6 py-16 animate-fade-in-up" style={{ animationDelay: '1000ms' }}>
        <h2 className="mb-6 text-center text-3xl font-bold text-white">Frequently asked questions</h2>
        <FAQ q="Is it free to start?" a="Yes. You can create and export courses on the free plan. Some advanced enrichments may require API keys." delay={1100} />
        <FAQ q="Can I use my own videos?" a="Absolutely. Replace or choose any embeddable YouTube video per lesson." delay={1200} />
        <FAQ q="Where is my data stored?" a="Your content is stored securely. You can export as PDF anytime." delay={1300} />
      </section>

      {/* Final CTA */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-20 animate-fade-in-up" style={{ animationDelay: '1200ms' }}>
        <div className="rounded-3xl border border-primary-500/30 bg-gradient-to-r from-primary-500/10 to-emerald-500/10 p-8 text-center shadow-2xl shadow-primary-500/20">
          <div className="mx-auto max-w-3xl text-white">
            <h3 className="text-3xl font-bold mb-4">Teach your next cohort with AI superpowers</h3>
            <p className="text-lg text-primary-100 mb-8">Generate a course in minutes. Enrich with videos and MCQs. Share and track progress.</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {user ? (
                <Link to="/" className="inline-flex items-center gap-3 rounded-2xl bg-primary-500 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-primary-500/30 transition-all hover:bg-primary-400 hover:scale-105 hover:shadow-2xl">
                  Open dashboard
                  <ArrowRight className="h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="inline-flex items-center gap-3 rounded-2xl bg-primary-500 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-primary-500/30 transition-all hover:bg-primary-400 hover:scale-105 hover:shadow-2xl">
                    Get started free
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link to="/login" className="inline-flex items-center gap-3 rounded-2xl border border-white/10 px-8 py-4 text-lg font-medium text-slate-200 transition-all hover:border-primary-400 hover:text-primary-200 hover:scale-105">
                    <PlayCircle className="h-5 w-5" />
                    View demo
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mx-auto max-w-6xl px-6 pb-10 pt-8 text-xs text-slate-500">
        © {new Date().getFullYear()} LearnifyAI. All rights reserved.
      </footer>
    </div>
  )
}

export default LandingPage