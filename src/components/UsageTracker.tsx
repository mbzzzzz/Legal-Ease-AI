import { motion } from 'framer-motion'
import { FiFileText, FiMessageCircle, FiDownload } from 'react-icons/fi'

type UsageData = {
  analyses: { used: number; limit: number }
  chat: { used: number; limit: number }
  downloads: { used: number; limit: number }
}

type UsageTrackerProps = {
  usage: UsageData
  plan: string
}

export default function UsageTracker({ usage, plan }: UsageTrackerProps) {
  const getProgressColor = (used: number, limit: number) => {
    const percentage = (used / limit) * 100
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 75) return 'bg-yellow-500'
    return 'bg-brand'
  }

  const getProgressWidth = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-neutral-900">Usage This Month</h3>
        <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">{plan}</span>
      </div>

      <div className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiFileText className="h-4 w-4 text-neutral-600" />
              <span className="text-sm font-medium text-neutral-700">Document Analyses</span>
            </div>
            <span className="text-sm text-neutral-600">
              {usage.analyses.used} / {usage.analyses.limit}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-neutral-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgressWidth(usage.analyses.used, usage.analyses.limit)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-2 rounded-full ${getProgressColor(usage.analyses.used, usage.analyses.limit)}`}
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiMessageCircle className="h-4 w-4 text-neutral-600" />
              <span className="text-sm font-medium text-neutral-700">AI Chat Requests</span>
            </div>
            <span className="text-sm text-neutral-600">
              {usage.chat.used} / {usage.chat.limit}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-neutral-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgressWidth(usage.chat.used, usage.chat.limit)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
              className={`h-2 rounded-full ${getProgressColor(usage.chat.used, usage.chat.limit)}`}
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiDownload className="h-4 w-4 text-neutral-600" />
              <span className="text-sm font-medium text-neutral-700">Downloads</span>
            </div>
            <span className="text-sm text-neutral-600">
              {usage.downloads.used} / {usage.downloads.limit}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-neutral-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgressWidth(usage.downloads.used, usage.downloads.limit)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
              className={`h-2 rounded-full ${getProgressColor(usage.downloads.used, usage.downloads.limit)}`}
            />
          </div>
        </div>
      </div>

      {usage.analyses.used >= usage.analyses.limit * 0.9 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 rounded-xl bg-yellow-50 border border-yellow-200 p-3"
        >
          <p className="text-sm text-yellow-800">
            ⚠️ You're approaching your usage limit. Consider upgrading your plan.
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}
