import { motion } from 'framer-motion'
import { FiCheck, FiStar } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Logo from '../components/Logo'
import GlassAurora from '../components/GlassAurora'
import NayaPayCheckout from '../components/NayaPayCheckout'

const plans = [
  {
    name: 'Starter',
    price: 2900, // PKR
    period: '/month',
    description: 'Perfect for small teams',
    features: [
      '10 document analyses per month',
      '50 AI chat requests',
      'Basic risk detection',
      'PDF download',
      'Email support'
    ],
    popular: false,
    cta: 'Start Free Trial',
    planId: 'starter' as const
  },
  {
    name: 'Pro',
    price: 9900, // PKR
    period: '/month',
    description: 'For growing businesses',
    features: [
      '50 document analyses per month',
      '200 AI chat requests',
      'Advanced risk detection',
      'Priority support',
      'API access',
      'Custom integrations'
    ],
    popular: true,
    cta: 'Start Free Trial',
    planId: 'pro' as const
  },
  {
    name: 'Business',
    price: 29900, // PKR
    period: '/month',
    description: 'For larger organizations',
    features: [
      '200 document analyses per month',
      '1000 AI chat requests',
      'Enterprise-grade security',
      'Dedicated support',
      'Custom training',
      'SLA guarantee'
    ],
    popular: false,
    cta: 'Contact Sales',
    planId: 'business' as const
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Tailored solutions',
    features: [
      'Unlimited analyses',
      'Unlimited chat requests',
      'White-label options',
      'On-premise deployment',
      'Custom AI models',
      '24/7 dedicated support'
    ],
    popular: false,
    cta: 'Contact Sales',
    planId: 'enterprise' as const
  }
]

export default function PricingPage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-white via-white to-white">
      <GlassAurora />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <header className="mb-16 text-center">
          <Logo />
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 text-4xl font-bold text-neutral-900 md:text-5xl"
          >
            Simple, transparent pricing
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-lg text-neutral-600"
          >
            Choose the plan that fits your needs. All plans include a 14-day free trial.
          </motion.p>
        </header>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ 
                y: -8, 
                scale: 1.02,
                boxShadow: '0 20px 40px rgba(82, 39, 255, 0.1)'
              }}
              className={`relative glass rounded-2xl p-8 transition-all duration-300 ${
                plan.popular ? 'ring-2 ring-brand' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">
                    <FiStar className="h-3 w-3" />
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="text-center">
                <h3 className="text-xl font-semibold text-neutral-900">{plan.name}</h3>
                <p className="mt-1 text-sm text-neutral-600">{plan.description}</p>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-neutral-900">
                    {typeof plan.price === 'number' ? `PKR ${plan.price.toLocaleString()}` : plan.price}
                  </span>
                  <span className="text-neutral-600">{plan.period}</span>
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <FiCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" />
                    <span className="text-sm text-neutral-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {plan.cta === 'Contact Sales' ? (
                <button
                  className="mt-8 w-full rounded-xl border border-neutral-200 bg-white/70 px-4 py-3 text-sm font-medium text-neutral-900 transition-all hover:border-brand"
                  onClick={() => {
                    toast.success('Contact sales team for Enterprise pricing')
                  }}
                >
                  {plan.cta}
                </button>
              ) : (
                <div className="mt-8">
                  <NayaPayCheckout
                    planId={plan.planId}
                    planName={plan.name}
                    amount={plan.price as number}
                    billingCycle="monthly"
                    onSuccess={() => {
                      toast.success(`Welcome to ${plan.name}! Redirecting to app...`)
                      setTimeout(() => {
                        window.location.href = '/app'
                      }, 2000)
                    }}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center"
        >
          <div className="glass rounded-2xl p-8">
            <h3 className="text-xl font-semibold text-neutral-900">Usage Limits</h3>
            <p className="mt-2 text-neutral-600">
              Each plan includes monthly usage limits that reset on your billing cycle.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-white/70 p-4">
                <div className="text-lg font-semibold text-neutral-900">Document Analyses</div>
                <div className="text-sm text-neutral-600">AI-powered contract review</div>
              </div>
              <div className="rounded-xl bg-white/70 p-4">
                <div className="text-lg font-semibold text-neutral-900">AI Chat Requests</div>
                <div className="text-sm text-neutral-600">Interactive Q&A about contracts</div>
              </div>
              <div className="rounded-xl bg-white/70 p-4">
                <div className="text-lg font-semibold text-neutral-900">Downloads</div>
                <div className="text-sm text-neutral-600">Annotated PDF exports</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
