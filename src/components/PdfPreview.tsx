import { useEffect, useMemo, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { motion, AnimatePresence } from 'framer-motion'
import { FiChevronLeft, FiChevronRight, FiFile, FiZoomIn, FiZoomOut } from 'react-icons/fi'

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`

type PdfPreviewProps = {
  file: File | null
}

export default function PdfPreview({ file }: PdfPreviewProps) {
  const [url, setUrl] = useState<string | null>(null)
  const [numPages, setNumPages] = useState<number | null>(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (!file) return setUrl(null)
    const u = URL.createObjectURL(file)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [file])

  const options = useMemo(() => ({ cMapUrl: '/cmaps/', cMapPacked: true }), [])

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
  }

  if (!file || !url) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex h-[420px] items-center justify-center rounded-xl border border-neutral-200 bg-white/70"
      >
        <div className="text-center">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-4xl mb-4"
          >
            📄
          </motion.div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">No document selected</h3>
          <p className="text-sm text-neutral-600">Upload a PDF to preview it here</p>
          <div className="mt-4 text-xs text-neutral-500">
            <p>Supported formats: PDF</p>
            <p>Max file size: 10MB</p>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10">
            <FiFile className="h-4 w-4 text-brand" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Document Preview</h3>
            <p className="text-sm text-neutral-600">{file.name}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 border border-neutral-200 rounded-lg">
            <button
              onClick={() => setScale(Math.max(0.5, scale - 0.25))}
              className="p-2 hover:bg-white/50 transition-colors"
            >
              <FiZoomOut className="h-4 w-4" />
            </button>
            <span className="px-2 text-xs text-neutral-600">{Math.round(scale * 100)}%</span>
            <button
              onClick={() => setScale(Math.min(2, scale + 0.25))}
              className="p-2 hover:bg-white/50 transition-colors"
            >
              <FiZoomIn className="h-4 w-4" />
            </button>
          </div>
          
          {/* Page navigation */}
          {numPages && numPages > 1 && (
            <div className="flex items-center gap-1 border border-neutral-200 rounded-lg">
              <button
                onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
                disabled={pageNumber <= 1}
                className="p-2 hover:bg-white/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-3 text-sm text-neutral-600">
                {pageNumber} of {numPages}
              </span>
              <button
                onClick={() => setPageNumber(Math.min(numPages, pageNumber + 1))}
                disabled={pageNumber >= numPages}
                className="p-2 hover:bg-white/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <motion.div 
        className="overflow-hidden rounded-xl border border-neutral-200 bg-white/70"
        animate={{ scale: scale }}
        transition={{ duration: 0.2 }}
      >
        <Document 
          file={url} 
          options={options} 
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center h-96">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
                <p className="text-sm text-neutral-600">Loading document...</p>
              </div>
            </div>
          }
          error={
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <p className="text-red-600 mb-2">Failed to load PDF</p>
                <p className="text-sm text-neutral-600">Please try uploading again</p>
              </div>
            </div>
          }
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={pageNumber}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Page 
                pageNumber={pageNumber} 
                width={920 * scale} 
                renderTextLayer={false} 
                renderAnnotationLayer={false} 
              />
            </motion.div>
          </AnimatePresence>
        </Document>
      </motion.div>
    </motion.div>
  )
}