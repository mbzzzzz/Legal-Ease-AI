import { motion } from 'framer-motion'
import { FiHeart, FiMail, FiShield, FiFileText } from 'react-icons/fi'
import Logo from './Logo'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const footerLinks = {
    Product: [
      { name: 'Features', href: '#features' },
      { name: 'Pricing', href: '/pricing' },
      { name: 'API', href: '#api' },
      { name: 'Integrations', href: '#integrations' },
    ],
    Company: [
      { name: 'About', href: '#about' },
      { name: 'Blog', href: '#blog' },
      { name: 'Careers', href: '#careers' },
      { name: 'Contact', href: '#contact' },
    ],
    Legal: [
      { name: 'Privacy Policy', href: '#privacy' },
      { name: 'Terms of Service', href: '#terms' },
      { name: 'Cookie Policy', href: '#cookies' },
      { name: 'GDPR', href: '#gdpr' },
    ],
    Support: [
      { name: 'Help Center', href: '#help' },
      { name: 'Documentation', href: '#docs' },
      { name: 'Status', href: '#status' },
      { name: 'Security', href: '#security' },
    ],
  }

  return (
    <footer className="border-t border-neutral-200 bg-white/50 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Logo and description */}
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-neutral-600">
              AI-powered contract analysis for modern legal teams. 
              Get instant insights, reduce risk, and save time.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <motion.a
                href="mailto:hello@legalease.ai"
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 text-sm text-neutral-600 hover:text-brand transition-colors"
              >
                <FiMail className="h-4 w-4" />
                hello@legalease.ai
              </motion.a>
            </div>
          </div>

          {/* Footer links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-neutral-900 mb-4">{category}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <motion.a
                      href={link.href}
                      whileHover={{ x: 4 }}
                      className="text-sm text-neutral-600 hover:text-brand transition-colors"
                    >
                      {link.name}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom section */}
        <div className="mt-12 border-t border-neutral-200 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <span>© {currentYear} LegalEase AI. Made with</span>
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <FiHeart className="h-4 w-4 text-red-500" />
              </motion.span>
              <span>for legal professionals.</span>
            </div>
            
            <div className="flex items-center gap-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 text-sm text-neutral-600"
              >
                <FiShield className="h-4 w-4" />
                <span>SOC 2 Compliant</span>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 text-sm text-neutral-600"
              >
                <FiFileText className="h-4 w-4" />
                <span>GDPR Ready</span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
