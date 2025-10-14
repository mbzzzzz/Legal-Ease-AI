import { motion } from 'framer-motion'

export default function ContractBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Contract-themed SVG background */}
      <svg
        className="absolute inset-0 h-full w-full opacity-5"
        viewBox="0 0 1200 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Abstract contract shapes */}
        <motion.path
          d="M100 200 L300 200 L300 400 L100 400 Z"
          fill="url(#gradient1)"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.1, scale: 1 }}
          transition={{ duration: 2, delay: 0.2 }}
        />
        <motion.path
          d="M800 300 L1000 300 L1000 500 L800 500 Z"
          fill="url(#gradient2)"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.1, scale: 1 }}
          transition={{ duration: 2, delay: 0.4 }}
        />
        <motion.path
          d="M400 100 L600 100 L600 300 L400 300 Z"
          fill="url(#gradient3)"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.1, scale: 1 }}
          transition={{ duration: 2, delay: 0.6 }}
        />
        
        {/* Document lines */}
        <motion.line
          x1="150"
          y1="250"
          x2="250"
          y2="250"
          stroke="#5227FF"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 1 }}
        />
        <motion.line
          x1="150"
          y1="280"
          x2="200"
          y2="280"
          stroke="#5227FF"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 1.2 }}
        />
        <motion.line
          x1="850"
          y1="350"
          x2="950"
          y2="350"
          stroke="#5227FF"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, delay: 1.4 }}
        />
        
        {/* Gradients */}
        <defs>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5227FF" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
          <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Floating document icons */}
      <motion.div
        className="absolute top-20 left-20 text-brand/20"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        📄
      </motion.div>
      <motion.div
        className="absolute top-40 right-32 text-brand/20"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        📋
      </motion.div>
      <motion.div
        className="absolute bottom-32 left-40 text-brand/20"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      >
        📊
      </motion.div>
    </div>
  )
}
