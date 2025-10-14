import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

type MagneticButtonProps = {
  label: string
  onClick?: () => void
  className?: string
}

export default function MagneticButton({ label, onClick, className }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 300, damping: 20 })
  const springY = useSpring(y, { stiffness: 300, damping: 20 })

  const onMove: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    x.set(dx * 0.2)
    y.set(dy * 0.2)
  }

  const onLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.button
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
      style={{ x: springX, y: springY }}
      className={`rounded-2xl border border-white/50 bg-white/70 px-6 py-3 text-sm font-medium text-neutral-900 shadow-sm hover:border-brand ${className ?? ''}`}
    >
      {label}
    </motion.button>
  )
}


