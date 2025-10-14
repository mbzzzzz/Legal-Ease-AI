import { PropsWithChildren } from 'react'
import { motion } from 'framer-motion'

type GlowButtonProps = PropsWithChildren<{
  as?: 'a' | 'button'
  href?: string
  className?: string
  onClick?: () => void
}>

export default function GlowButton({ as = 'a', href = '#', className, onClick, children }: GlowButtonProps) {
  const Comp: any = as
  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="relative inline-block">
      <div className="pointer-events-none absolute inset-0 -z-10 rounded-2xl bg-brand/60 blur-xl opacity-60" />
      <Comp
        href={href}
        onClick={onClick}
        className={`rounded-2xl bg-brand px-6 py-3 text-white shadow-lg shadow-brand/30 ${className ?? ''}`}
      >
        {children}
      </Comp>
    </motion.div>
  )
}


