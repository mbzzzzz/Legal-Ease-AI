import { motion } from 'framer-motion'
import { useState } from 'react'

type LogoProps = {
  size?: number
  showWordmark?: boolean
}

export default function Logo({ size = 28, showWordmark = true }: LogoProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div 
      className="flex items-center gap-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        animate={isHovered ? { scale: 1.05 } : { scale: 1 }}
        transition={{ duration: 0.2 }}
        className="relative"
      >
        <img src="/logo.svg" width={size} height={size} alt="LegalEase AI logo" />
        
        {/* Shimmer effect on hover */}
        {isHovered && (
          <motion.div
            className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white/30 to-transparent"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          />
        )}
      </motion.div>
      
      {showWordmark && (
        <motion.div 
          className="select-none text-base font-semibold tracking-tight"
          animate={isHovered ? { color: '#5227FF' } : { color: '#1f2937' }}
          transition={{ duration: 0.2 }}
        >
          <span className="accent">Legal</span>Ease <span className="text-brand">AI</span>
        </motion.div>
      )}
    </motion.div>
  )
}