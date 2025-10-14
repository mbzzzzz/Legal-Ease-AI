import { motion, useScroll, useTransform } from 'framer-motion'
import { useState } from 'react'
import { FiMenu, FiX } from 'react-icons/fi'
import Logo from './Logo'
import AuthButton from './AuthButton'

type StickyNavProps = {
  isAuthenticated: boolean
  user?: { name: string; email: string }
  onLogin: () => void
  onLogout: () => void
}

export default function StickyNav({ isAuthenticated, user, onLogin, onLogout }: StickyNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { scrollY } = useScroll()
  const backgroundColor = useTransform(scrollY, [0, 100], ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.95)'])
  const backdropFilter = useTransform(scrollY, [0, 100], ['blur(0px)', 'blur(10px)'])
  const boxShadow = useTransform(scrollY, [0, 100], ['0 0 0 rgba(0,0,0,0)', '0 4px 20px rgba(0,0,0,0.1)'])

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Dashboard', href: '/app' },
  ]

  return (
    <motion.nav
      style={{ backgroundColor, backdropFilter, boxShadow }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/20"
    >
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-neutral-700 hover:text-brand transition-colors"
              >
                {item.name}
              </a>
            ))}
            <AuthButton
              isAuthenticated={isAuthenticated}
              user={user}
              onLogin={onLogin}
              onLogout={onLogout}
            />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/50 transition-colors"
          >
            {isMobileMenuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={false}
          animate={{ height: isMobileMenuOpen ? 'auto' : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="md:hidden overflow-hidden"
        >
          <div className="pt-4 pb-2 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="block px-3 py-2 text-sm font-medium text-neutral-700 hover:text-brand hover:bg-white/50 rounded-lg transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </a>
            ))}
            <div className="px-3 py-2">
              <AuthButton
                isAuthenticated={isAuthenticated}
                user={user}
                onLogin={onLogin}
                onLogout={onLogout}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.nav>
  )
}
