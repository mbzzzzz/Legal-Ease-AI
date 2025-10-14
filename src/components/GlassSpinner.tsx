import { motion } from 'framer-motion'

export default function GlassSpinner() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/60 px-3 py-1 text-sm text-brand">
      <motion.span
        className="block h-4 w-4 rounded-full border-2 border-brand border-t-transparent"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      />
      Analyzing…
    </div>
  )
}


