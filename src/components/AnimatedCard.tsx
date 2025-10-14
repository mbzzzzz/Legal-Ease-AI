import { type PropsWithChildren } from 'react'
import { motion } from 'framer-motion'

type AnimatedCardProps = PropsWithChildren<{ className?: string }>

export default function AnimatedCard({ className, children }: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20%' }}
      transition={{ duration: 0.5 }}
      className={`glass rounded-2xl p-6 ${className ?? ''}`}
    >
      {children}
    </motion.div>
  )
}


