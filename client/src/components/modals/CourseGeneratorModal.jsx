import { useState } from 'react'
import PropTypes from 'prop-types'
import { createPortal } from 'react-dom'
import { Loader2, Sparkles, Target, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../services/apiClient'

const featurePresets = [
  {
    id: 'includeHinglish',
    title: 'Hinglish audio',
    description: 'Generate Hinglish narration alongside English lesson content (coming soon)',
    disabled: true
  },
  {
    id: 'enrichAssessments',
    title: 'Smart assessments',
    description: 'Add scenario-based questions to each lesson',
    disabled: true
  }
]

const CourseGeneratorModal = ({ onClose }) => {
  const navigate = useNavigate()
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState('Beginners')
  const [tone, setTone] = useState('Mentor-like and encouraging')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!topic.trim() || loading) return

    setLoading(true)
    try {
      const payload = {
        topic: topic.trim(),
        audience,
        tone
      }

      const { data } = await apiClient.post('/generate/course', payload)
      if (data?.success && data.data?._id) {
        toast.success('Course generated successfully!')
        onClose()
        navigate(`/courses/${data.data._id}`)
      } else {
        toast.error(data?.message || 'Failed to generate course')
      }

      if (data?.warning) {
        toast.custom((t) => (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 shadow">
            {data.warning}
          </div>
        ), { duration: 6000 })
      }
    } catch (error) {
      const message = error?.response?.data?.message || 'Generation failed'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur">
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-950/95 p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-white/10 p-2 text-slate-400 transition hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white">Generate a bespoke course</h2>
            <p className="mt-1 max-w-xl text-sm text-slate-300">
              Paste a topic or problem statement. We&rsquo;ll craft a complete syllabus with modules, lessons, objectives, videos, and assessments.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <label className="block">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Target className="h-4 w-4" />
              Topic prompt
            </span>
            <textarea
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              rows={3}
              placeholder="e.g. Product Management fundamentals for first-time founders"
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              required
            />
          </label>

          <div className="grid gap-4 lg:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-200">Primary audience</span>
              <input
                type="text"
                value={audience}
                onChange={(event) => setAudience(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                placeholder="e.g. College freshmen"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-200">Instruction tone</span>
              <input
                type="text"
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                placeholder="e.g. Friendly and example-first"
              />
            </label>
          </div>

          <fieldset className="grid gap-3 md:grid-cols-2">
            {featurePresets.map((feature) => (
              <label
                key={feature.id}
                className={`flex cursor-pointer flex-col gap-2 rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-200 transition ${feature.disabled ? 'opacity-60' : 'hover:border-primary-400 hover:bg-primary-500/10'}`}
              >
                <div className="flex items-center gap-2">
                  <input type="checkbox" disabled={feature.disabled} className="h-4 w-4 rounded border-white/20 bg-transparent" />
                  <span className="font-semibold text-white">{feature.title}</span>
                </div>
                <p className="text-xs text-slate-400">{feature.description}</p>
              </label>
            ))}
          </fieldset>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-white/30 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate course
            </button>
          </div>
        </form>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

CourseGeneratorModal.propTypes = {
  onClose: PropTypes.func.isRequired
}

export default CourseGeneratorModal
