import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiCreditCard, FiSmartphone } from 'react-icons/fi'
import toast from 'react-hot-toast'

type NayaPayCheckoutProps = {
  planId: string
  planName: string
  amount: number
  billingCycle: string
  onSuccess: () => void
}

export default function NayaPayCheckout({ planId, planName, amount, billingCycle }: NayaPayCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'wallet'>('card')

  const handleCheckout = async () => {
    setIsLoading(true)
    toast.loading('Initiating NayaPay checkout...', { id: 'nayapay-checkout' })

    try {
      // Simulate payment processing
      setTimeout(() => {
        toast.success('Payment successful!', { id: 'nayapay-checkout' })
        setIsLoading(false)
      }, 2000)
    } catch (error: any) {
      toast.error(error.message || 'Payment failed.', { id: 'nayapay-checkout' })
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-4"
    >
      <div className="flex gap-2">
        <button
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
            selectedMethod === 'card'
              ? 'bg-brand text-white shadow-lg shadow-brand/20'
              : 'border border-neutral-200 bg-white/70 text-neutral-700 hover:border-brand'
          }`}
          onClick={() => setSelectedMethod('card')}
          disabled={isLoading}
        >
          <FiCreditCard className="h-4 w-4" /> Card
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
            selectedMethod === 'wallet'
              ? 'bg-brand text-white shadow-lg shadow-brand/20'
              : 'border border-neutral-200 bg-white/70 text-neutral-700 hover:border-brand'
          }`}
          onClick={() => setSelectedMethod('wallet')}
          disabled={isLoading}
        >
          <FiSmartphone className="h-4 w-4" /> Wallet
        </button>
      </div>

      <button
        onClick={handleCheckout}
        disabled={isLoading}
        className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-medium text-white shadow-lg shadow-brand/20 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Processing...' : `Subscribe to ${planName}`}
      </button>

      <p className="text-center text-xs text-neutral-500">
        Powered by NayaPay Arc. Secure payments for Visa, MasterCard, UnionPay & Wallets.
      </p>
    </motion.div>
  )
}