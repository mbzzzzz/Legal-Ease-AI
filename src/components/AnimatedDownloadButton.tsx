import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiDownload, FiCheck } from 'react-icons/fi'

type AnimatedDownloadButtonProps = {
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
  className?: string
}

export default function AnimatedDownloadButton({ 
  onClick, 
  disabled = false, 
  children, 
  className = '' 
}: AnimatedDownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([])

  const handleClick = async () => {
    if (disabled || isDownloading) return

    setIsDownloading(true)
    
    // Create ripple effect
    const newRipple = {
      id: Date.now(),
      x: Math.random() * 100,
      y: Math.random() * 100
    }
    setRipples(prev => [...prev, newRipple])

    try {
      await onClick()
      
      // Show success state
      setIsCompleted(true)
      setTimeout(() => {
        setIsCompleted(false)
        setIsDownloading(false)
      }, 2000)
    } catch (error) {
      setIsDownloading(false)
    }
  }

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled || isDownloading}
      className={`relative overflow-hidden rounded-xl px-6 py-3 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
    >
      {/* Ripple effects */}
      {ripples.map((ripple) => (
        <motion.div
          key={ripple.id}
          className="absolute rounded-full bg-white/30"
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            left: `${ripple.x}%`,
            top: `${ripple.y}%`,
            width: 20,
            height: 20,
            marginLeft: -10,
            marginTop: -10,
          }}
          onAnimationComplete={() => {
            setRipples(prev => prev.filter(r => r.id !== ripple.id))
          }}
        />
      ))}

      {/* Button content */}
      <motion.div
        className="flex items-center gap-2"
        animate={isCompleted ? { scale: 1.1 } : { scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        {isDownloading ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="h-4 w-4 border-2 border-white border-t-transparent rounded-full"
          />
        ) : isCompleted ? (
          <FiCheck className="h-4 w-4" />
        ) : (
          <FiDownload className="h-4 w-4" />
        )}
        
        <span>
          {isDownloading ? 'Downloading...' : isCompleted ? 'Downloaded!' : children}
        </span>
      </motion.div>

      {/* Success checkmark animation */}
      {isCompleted && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center bg-green-500 text-white"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          >
            <FiCheck className="h-6 w-6" />
          </motion.div>
        </motion.div>
      )}
    </motion.button>
  )
}
