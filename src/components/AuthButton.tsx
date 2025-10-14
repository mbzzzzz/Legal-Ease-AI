import { motion } from 'framer-motion'
import { FiUser, FiLogOut } from 'react-icons/fi'

type AuthButtonProps = {
  isAuthenticated: boolean
  user?: { name: string; email: string }
  onLogin: () => void
  onLogout: () => void
}

export default function AuthButton({ isAuthenticated, user, onLogin, onLogout }: AuthButtonProps) {
  if (isAuthenticated && user) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-3"
      >
        <div className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center">
            <FiUser className="h-4 w-4 text-brand" />
          </div>
          <div className="text-sm">
            <div className="font-medium text-neutral-900">{user.name}</div>
            <div className="text-xs text-neutral-600">{user.email}</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white/70 px-3 py-2 text-sm text-neutral-700 transition-colors hover:border-neutral-300"
        >
          <FiLogOut className="h-4 w-4" />
          Logout
        </button>
      </motion.div>
    )
  }

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onLogin}
      className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white shadow-lg shadow-brand/20 transition-all hover:shadow-brand/30"
    >
      <FiUser className="h-4 w-4" />
      Sign In
    </motion.button>
  )
}
