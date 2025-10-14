import { motion, useScroll, useTransform } from 'framer-motion'
import { useState } from 'react'
import { FiMessageCircle, FiX, FiExternalLink } from 'react-icons/fi'

export default function SurveyBanner() {
  const [isVisible, setIsVisible] = useState(true)
  const [isFloating, setIsFloating] = useState(false)
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 300], [0, -100])

  const handleSurveyClick = () => {
    // Open Google Form in new tab
    window.open('https://forms.google.com/your-survey-link', '_blank')
  }

  if (!isVisible) return null

  return (
    <motion.div
      style={{ y: isFloating ? y : 0 }}
      className={`fixed ${
        isFloating ? 'bottom-4 right-4 z-50' : 'sticky bottom-0 left-0 right-0'
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass rounded-2xl p-6 shadow-lg ${
          isFloating ? 'w-80' : 'w-full'
        }`}
      >
        <div className="flex items-start gap-4">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10"
          >
            <FiMessageCircle className="h-6 w-6 text-brand" />
          </motion.div>
          
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              Help shape LegalEase AI
            </h3>
            <p className="text-sm text-neutral-600 mb-4">
              Two minutes. Your feedback steers our roadmap.
            </p>
            
            <div className="flex gap-2">
              <motion.button
                onClick={handleSurveyClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white shadow-lg shadow-brand/20 transition-all hover:shadow-brand/30"
              >
                <span>Open Survey</span>
                <FiExternalLink className="h-4 w-4" />
              </motion.button>
              
              <motion.button
                onClick={() => setIsFloating(!isFloating)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="rounded-xl border border-neutral-200 bg-white/70 px-4 py-2 text-sm font-medium text-neutral-700 transition-all hover:border-brand"
              >
                {isFloating ? 'Pin' : 'Float'}
              </motion.button>
            </div>
          </div>
          
          <motion.button
            onClick={() => setIsVisible(false)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/50 transition-colors"
          >
            <FiX className="h-4 w-4 text-neutral-500" />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
