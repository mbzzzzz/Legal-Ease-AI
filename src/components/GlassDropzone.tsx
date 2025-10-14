import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiUpload, FiFile, FiX, FiCheck } from 'react-icons/fi'

type GlassDropzoneProps = {
  onFile: (file: File) => void
  onRemove?: () => void
  selectedFile?: File | null
}

export default function GlassDropzone({ onFile, onRemove, selectedFile }: GlassDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    const files = Array.from(e.dataTransfer.files)
    if (files[0] && files[0].type === 'application/pdf') {
      onFile(files[0])
    }
  }, [onFile])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files[0] && files[0].type === 'application/pdf') {
      onFile(files[0])
    }
  }, [onFile])

  if (selectedFile) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mt-4 glass rounded-xl p-6"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand/10">
            <FiFile className="h-6 w-6 text-brand" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-neutral-900">{selectedFile.name}</p>
            <p className="text-sm text-neutral-600">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF Document
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRemove}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
          >
            <FiX className="h-4 w-4" />
          </motion.button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.label
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-4 block cursor-pointer rounded-xl border border-dashed p-10 text-center transition-all glass ${
        isDragActive 
          ? 'border-brand bg-brand/5 scale-[1.02]' 
          : 'border-neutral-200 hover:bg-white/40 hover:border-brand/50'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <motion.div
        animate={isDragActive ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
        transition={{ duration: 0.2 }}
        className="mb-4 flex justify-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10">
          <motion.div
            animate={isDragActive ? { y: [-2, 2, -2] } : { y: 0 }}
            transition={{ duration: 0.5, repeat: isDragActive ? Infinity : 0 }}
          >
            <FiUpload className="h-8 w-8 text-brand" />
          </motion.div>
        </div>
      </motion.div>

      <motion.p 
        className="text-sm text-neutral-600"
        animate={isDragActive ? { color: '#5227FF' } : { color: '#6b7280' }}
      >
        {isDragActive ? 'Drop your PDF here' : 'Drop your PDF here or click to upload'}
      </motion.p>
      
      <motion.p 
        className="mt-2 text-xs text-neutral-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        Supported: PDF • Max size: 10MB
      </motion.p>
    </motion.label>
  )
}


