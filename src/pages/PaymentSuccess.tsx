import { motion } from 'framer-motion'
import { FiCheckCircle, FiDownload, FiArrowRight } from 'react-icons/fi'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Logo from '../components/Logo'
import GlassAurora from '../components/GlassAurora'

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const [paymentDetails, setPaymentDetails] = useState<any>(null)
  const sessionId = searchParams.get('session_id')

  useEffect(() => {
    if (sessionId) {
      // Simulate fetching payment details
      setTimeout(() => {
        setPaymentDetails({
          amount: 'PKR 2,900',
          plan: 'Starter Plan',
          status: 'success',
          transactionId: sessionId
        })
        toast.success('Payment successful! Welcome to LegalEase AI!')
      }, 1000)
    }
  }, [sessionId])

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-white via-white to-white">
      <GlassAurora />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <header className="mb-8 text-center">
          <Logo />
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100"
          >
            <FiCheckCircle className="h-10 w-10 text-green-600" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-4 text-3xl font-bold text-neutral-900"
          >
            Payment Successful!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8 text-lg text-neutral-600"
          >
            Your subscription has been activated. You can now access all features of LegalEase AI.
          </motion.p>

          {paymentDetails && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-8 rounded-2xl bg-white/70 p-6 text-left"
            >
              <h3 className="mb-4 text-lg font-semibold text-neutral-900">Payment Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Plan:</span>
                  <span className="font-medium text-neutral-900">{paymentDetails.plan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Amount:</span>
                  <span className="font-medium text-neutral-900">{paymentDetails.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Status:</span>
                  <span className="font-medium text-green-600 capitalize">{paymentDetails.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Transaction ID:</span>
                  <span className="font-mono text-sm text-neutral-500">{paymentDetails.transactionId}</span>
                </div>
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col gap-4 sm:flex-row sm:justify-center"
          >
            <button
              onClick={() => window.location.href = '/app'}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-white font-medium shadow-lg shadow-brand/20 transition-all hover:scale-[1.02]"
            >
              <FiArrowRight className="h-4 w-4" />
              Go to App
            </button>
            
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white/70 px-6 py-3 text-neutral-700 font-medium transition-all hover:border-brand"
            >
              <FiDownload className="h-4 w-4" />
              Download Receipt
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-8 rounded-xl bg-blue-50 border border-blue-200 p-4"
          >
            <p className="text-sm text-blue-800">
              <strong>Next Steps:</strong> You'll receive a confirmation email shortly. 
              Your subscription is now active and you can start analyzing contracts immediately.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
