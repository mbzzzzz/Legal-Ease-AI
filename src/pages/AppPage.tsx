import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiUploadCloud, FiDownload, FiMessageCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Logo from '../components/Logo'
import GlowButton from '../components/GlowButton'
import GlassAurora from '../components/GlassAurora'
import GlassDropzone from '../components/GlassDropzone'
import GlassSpinner from '../components/GlassSpinner'
import RevealList from '../components/RevealList'
import PdfPreview from '../components/PdfPreview'
import UsageTracker from '../components/UsageTracker'
import AuthButton from '../components/AuthButton'
import AnimatedDownloadButton from '../components/AnimatedDownloadButton'
import GeminiChat from '../components/GeminiChat'
import { analyze, annotate, downloadUrl, uploadFile } from '../lib/api'

type Severity = 'high' | 'medium' | 'low'

type Issue = { id: string; title: string; severity: Severity; detail: string }

export default function AppPage() {
  const [fileName, setFileName] = useState<string | null>(null)
  const [fileObj, setFileObj] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [issues, setIssues] = useState<Issue[] | null>(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<{ name: string; email: string } | undefined>()
  const [usage, setUsage] = useState({
    analyses: { used: 3, limit: 10 },
    chat: { used: 12, limit: 50 },
    downloads: { used: 1, limit: 10 }
  })

  useMemo(() => null, [])

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-white via-white to-white">
      <GlassAurora />
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <header className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-4">
            <a href="/" className="text-sm text-neutral-500 hover:text-neutral-900">Home</a>
            <AuthButton
              isAuthenticated={isAuthenticated}
              user={user}
              onLogin={() => {
                setIsAuthenticated(true)
                setUser({ name: 'John Doe', email: 'john@example.com' })
                toast.success('Welcome back!')
              }}
              onLogout={() => {
                setIsAuthenticated(false)
                setUser(undefined)
                toast.success('Logged out successfully')
              }}
            />
          </div>
        </header>

        <main className="mt-8 grid gap-4 md:gap-6 lg:grid-cols-3">
          <motion.section layout className="lg:col-span-2 glass rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <FiUploadCloud className="h-6 w-6 text-brand" />
              <h2 className="text-lg font-semibold">Upload Document</h2>
            </div>
            <GlassDropzone
              onFile={async (file) => {
                const name = file.name
                setFileName(name)
                setFileObj(file)
                if (name) {
                  setIsAnalyzing(true)
                  setIssues(null)
                  setAnswer(null)
                  try {
                    toast.loading('Uploading document...', { id: 'upload' })
                    const { key } = await uploadFile(file)
                    toast.success('Document uploaded successfully!', { id: 'upload' })
                    
                    toast.loading('Analyzing contract...', { id: 'analyze' })
                    const res = await analyze(key)
                    const items = (res as any).issues || (res as any)
                    setIssues(items)
                    setIsAnalyzing(false)
                    toast.success('Analysis complete!', { id: 'analyze' })
                  } catch (e: any) {
                    console.error(e)
                    setIsAnalyzing(false)
                    toast.error(e.message || 'Upload failed. Please try again.', { id: 'upload' })
                    toast.dismiss('analyze')
                  }
                }
              }}
              onRemove={() => {
                setFileName(null)
                setFileObj(null)
                setIssues(null)
                setAnswer(null)
                toast.success('File removed')
              }}
              selectedFile={fileObj}
            />
            {fileName && <p className="mt-2 text-xs text-neutral-500">Selected: {fileName}</p>}
          </motion.section>

          <GeminiChat 
            documentText={fileObj ? 'Contract document uploaded' : undefined}
            onAnalysisComplete={(response) => {
              setAnswer(response)
              toast.success('AI analysis complete!')
            }}
            className="lg:col-span-1"
          />

          <motion.section layout className="glass rounded-2xl p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">PDF Preview</h2>
              <AnimatePresence mode="wait">
                {isAnalyzing && (
                  <motion.div
                    key="spinner"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-sm text-brand"
                  >
                    <GlassSpinner />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="mt-4">
              <PdfPreview file={fileObj} />
            </div>
          </motion.section>

          <motion.section layout className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Results</h2>
              <AnimatedDownloadButton
                onClick={async () => {
                  if (!fileObj || !issues) return
                  try {
                    toast.loading('Generating annotated PDF...', { id: 'download' })
                    const { key } = await uploadFile(fileObj)
                    const annotated = await annotate(key, issues as any)
                    const url = downloadUrl(annotated.key)
                    window.open(url, '_blank')
                    toast.success('Download started!', { id: 'download' })
                  } catch (e: any) {
                    console.error(e)
                    toast.error(e.message || 'Download failed. Please try again.', { id: 'download' })
                    throw e
                  }
                }}
                className="inline-flex items-center gap-2 bg-brand text-white shadow-lg shadow-brand/20"
              >
                Download Results
              </AnimatedDownloadButton>
            </div>
            <div className="mt-4 min-h-24">
              <AnimatePresence mode="popLayout">
                {isAnalyzing && (
                  <motion.div
                    key="skeleton"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-2"
                  >
                    {[0,1,2].map((i) => (
                      <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-200/60" />
                    ))}
                  </motion.div>
                )}
                {issues && !isAnalyzing && (
                  <RevealList className="space-y-2 text-sm">
                    {issues.map((issue) => (
                      <div key={issue.id} className="flex items-start gap-3 rounded-lg border p-3 bg-white/70">
                        <span
                          className={`mt-1 inline-block h-2.5 w-2.5 rounded-full ${
                            issue.severity === 'high' ? 'bg-red-500' : issue.severity === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          aria-hidden
                        />
                        <div>
                          <div className="font-medium">{issue.title}</div>
                          <div className="text-xs opacity-80">{issue.detail}</div>
                        </div>
                      </div>
                    ))}
                  </RevealList>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </main>
      </div>
    </div>
  )
}


