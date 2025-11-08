import { useEffect, useState } from 'react'
import { BookOpen, Sparkles } from 'lucide-react'

const StartupSplash = ({ minDuration = 4000 }) => {
  const [visible, setVisible] = useState(true)
  const [fade, setFade] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setFade(true)
      setTimeout(() => setVisible(false), 350)
    }, Math.max(0, minDuration))
    return () => clearTimeout(t)
  }, [minDuration])

  if (!visible) return null

  return (
    <div className={`fixed inset-0 z-[1000] flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 transition-opacity duration-300 ${fade ? 'opacity-0' : 'opacity-100'}`}>
      <div className="relative flex flex-col items-center gap-5">
        <div className="relative">
          <div className="h-24 w-24 animate-pulse rounded-3xl bg-primary-500/20 ring-1 ring-primary-500/30" />
          <BookOpen className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-primary-300" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Sparkles className="h-4 w-4 text-primary-300" />
          Booting your learning studio...
        </div>
        <div className="mt-1 h-1 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/3 animate-[progress_1.4s_ease-in-out_infinite] rounded-full bg-primary-400" />
        </div>
      </div>
      <style>{`@keyframes progress { 0%{transform:translateX(-100%)} 50%{transform:translateX(100%)} 100%{transform:translateX(300%)} }`}</style>
    </div>
  )
}

export default StartupSplash
