# NayaPay Arc Integration Guide for LegalEase AI

## Overview

NayaPay Arc is Pakistan's leading card and wallet gateway, supporting Visa, MasterCard, UnionPay, and Pakistani wallets. This guide covers complete integration for subscription and one-time payments.

## Prerequisites

- NayaPay Arc merchant account
- NayaPay Arc API credentials
- Azure Functions backend
- Node.js 18+

## Step 1: NayaPay Arc Account Setup

### Create Merchant Account
1. Visit [NayaPay Arc](https://arc.nayapay.com)
2. Register for merchant account
3. Complete KYC verification
4. Get API credentials from dashboard

### API Credentials
- **Merchant ID**: Your unique merchant identifier
- **API Key**: For authentication
- **Secret Key**: For webhook verification
- **Webhook URL**: Your Azure Function endpoint

## Step 2: Backend Integration

### Install NayaPay Arc SDK
```bash
cd api
npm install axios
```

### Create NayaPay Arc Service
```typescript
// api/src/shared/nayapay.ts
import axios from 'axios';

const NAYAPAY_BASE_URL = 'https://api.arc.nayapay.com/v1';
const MERCHANT_ID = process.env.NAYAPAY_MERCHANT_ID!;
const API_KEY = process.env.NAYAPAY_API_KEY!;
const SECRET_KEY = process.env.NAYAPAY_SECRET_KEY!;

export interface NayaPayPaymentRequest {
  amount: number;
  currency: string;
  order_id: string;
  customer_email: string;
  customer_name: string;
  description: string;
  return_url: string;
  webhook_url: string;
}

export interface NayaPaySubscriptionRequest {
  plan_id: string;
  customer_email: string;
  customer_name: string;
  amount: number;
  currency: string;
  billing_cycle: 'monthly' | 'yearly';
  return_url: string;
  webhook_url: string;
}

export class NayaPayService {
  private headers = {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
    'X-Merchant-ID': MERCHANT_ID,
  };

  async createPayment(paymentData: NayaPayPaymentRequest) {
    try {
      const response = await axios.post(
        `${NAYAPAY_BASE_URL}/payments`,
        paymentData,
        { headers: this.headers }
      );
      return response.data;
    } catch (error) {
      console.error('NayaPay payment creation failed:', error);
      throw new Error('Payment creation failed');
    }
  }

  async createSubscription(subscriptionData: NayaPaySubscriptionRequest) {
    try {
      const response = await axios.post(
        `${NAYAPAY_BASE_URL}/subscriptions`,
        subscriptionData,
        { headers: this.headers }
      );
      return response.data;
    } catch (error) {
      console.error('NayaPay subscription creation failed:', error);
      throw new Error('Subscription creation failed');
    }
  }

  async getPaymentStatus(paymentId: string) {
    try {
      const response = await axios.get(
        `${NAYAPAY_BASE_URL}/payments/${paymentId}`,
        { headers: this.headers }
      );
      return response.data;
    } catch (error) {
      console.error('NayaPay payment status check failed:', error);
      throw new Error('Payment status check failed');
    }
  }

  async cancelSubscription(subscriptionId: string) {
    try {
      const response = await axios.post(
        `${NAYAPAY_BASE_URL}/subscriptions/${subscriptionId}/cancel`,
        {},
        { headers: this.headers }
      );
      return response.data;
    } catch (error) {
      console.error('NayaPay subscription cancellation failed:', error);
      throw new Error('Subscription cancellation failed');
    }
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', SECRET_KEY)
      .update(payload)
      .digest('hex');
    
    return signature === expectedSignature;
  }
}

export const nayapayService = new NayaPayService();
```

### Create Payment Endpoints
```typescript
// api/src/payment/index.ts
import { AzureFunction, Context, HttpRequest } from '@azure/functions';
import { nayapayService } from '../shared/nayapay';

const httpTrigger: AzureFunction = async (context: Context, req: HttpRequest) => {
  if (req.method === 'POST') {
    const { planId, customerEmail, customerName, amount } = req.body;
    
    try {
      const paymentData = {
        amount: amount * 100, // Convert to paisa
        currency: 'PKR',
        order_id: `legal-ease-${Date.now()}`,
        customer_email: customerEmail,
        customer_name: customerName,
        description: `LegalEase AI - ${planId} Plan`,
        return_url: `${process.env.FRONTEND_URL}/payment-success`,
        webhook_url: `${process.env.BACKEND_URL}/api/nayapay-webhook`,
      };

      const payment = await nayapayService.createPayment(paymentData);
      
      context.res = {
        status: 200,
        body: {
          paymentId: payment.id,
          paymentUrl: payment.payment_url,
          status: payment.status
        }
      };
    } catch (error) {
      console.error('Payment creation error:', error);
      context.res = { status: 500, body: 'Payment creation failed' };
    }
  } else {
    context.res = { status: 405, body: 'Method not allowed' };
  }
};

export default httpTrigger;
```

### Create Subscription Endpoints
```typescript
// api/src/subscription/index.ts
import { AzureFunction, Context, HttpRequest } from '@azure/functions';
import { nayapayService } from '../shared/nayapay';

const httpTrigger: AzureFunction = async (context: Context, req: HttpRequest) => {
  if (req.method === 'POST') {
    const { planId, customerEmail, customerName, amount, billingCycle } = req.body;
    
    try {
      const subscriptionData = {
        plan_id: planId,
        customer_email: customerEmail,
        customer_name: customerName,
        amount: amount * 100, // Convert to paisa
        currency: 'PKR',
        billing_cycle: billingCycle,
        return_url: `${process.env.FRONTEND_URL}/subscription-success`,
        webhook_url: `${process.env.BACKEND_URL}/api/nayapay-webhook`,
      };

      const subscription = await nayapayService.createSubscription(subscriptionData);
      
      context.res = {
        status: 200,
        body: {
          subscriptionId: subscription.id,
          paymentUrl: subscription.payment_url,
          status: subscription.status
        }
      };
    } catch (error) {
      console.error('Subscription creation error:', error);
      context.res = { status: 500, body: 'Subscription creation failed' };
    }
  } else {
    context.res = { status: 405, body: 'Method not allowed' };
  }
};

export default httpTrigger;
```

### Create Webhook Handler
```typescript
// api/src/nayapay-webhook/index.ts
import { AzureFunction, Context, HttpRequest } from '@azure/functions';
import { nayapayService } from '../shared/nayapay';

const httpTrigger: AzureFunction = async (context: Context, req: HttpRequest) => {
  const signature = req.headers['x-nayapay-signature'];
  const payload = JSON.stringify(req.body);

  // Verify webhook signature
  if (!nayapayService.verifyWebhookSignature(payload, signature)) {
    context.res = { status: 401, body: 'Invalid signature' };
    return;
  }

  const event = req.body;
  console.log('NayaPay webhook received:', event.type);

  switch (event.type) {
    case 'payment.success':
      await handlePaymentSuccess(event.data);
      break;
    
    case 'payment.failed':
      await handlePaymentFailed(event.data);
      break;
    
    case 'subscription.created':
      await handleSubscriptionCreated(event.data);
      break;
    
    case 'subscription.updated':
      await handleSubscriptionUpdated(event.data);
      break;
    
    case 'subscription.cancelled':
      await handleSubscriptionCancelled(event.data);
      break;
    
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  context.res = { status: 200, body: 'Webhook processed' };
};

async function handlePaymentSuccess(data: any) {
  // Update user plan status
  console.log('Payment successful:', data.payment_id);
  // Update database with successful payment
}

async function handlePaymentFailed(data: any) {
  // Handle failed payment
  console.log('Payment failed:', data.payment_id);
  // Send notification to user
}

async function handleSubscriptionCreated(data: any) {
  // Activate user subscription
  console.log('Subscription created:', data.subscription_id);
  // Update user plan in database
}

async function handleSubscriptionUpdated(data: any) {
  // Update subscription status
  console.log('Subscription updated:', data.subscription_id);
  // Update user plan in database
}

async function handleSubscriptionCancelled(data: any) {
  // Handle subscription cancellation
  console.log('Subscription cancelled:', data.subscription_id);
  // Downgrade user to free plan
}

export default httpTrigger;
```

## Step 3: Frontend Integration

### Install NayaPay Arc SDK
```bash
npm install @nayapay/arc-sdk
```

### Create NayaPay Arc Service
```typescript
// src/lib/nayapay.ts
export interface NayaPayConfig {
  merchantId: string;
  environment: 'sandbox' | 'production';
}

export interface PaymentRequest {
  planId: string;
  amount: number;
  customerEmail: string;
  customerName: string;
}

export interface SubscriptionRequest {
  planId: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly';
  customerEmail: string;
  customerName: string;
}

export class NayaPayClient {
  private baseUrl: string;

  constructor(private config: NayaPayConfig) {
    this.baseUrl = config.environment === 'production' 
      ? 'https://api.arc.nayapay.com/v1'
      : 'https://sandbox-api.arc.nayapay.com/v1';
  }

  async createPayment(paymentData: PaymentRequest) {
    try {
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });

      if (!response.ok) {
        throw new Error('Payment creation failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Payment error:', error);
      throw error;
    }
  }

  async createSubscription(subscriptionData: SubscriptionRequest) {
    try {
      const response = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscriptionData),
      });

      if (!response.ok) {
        throw new Error('Subscription creation failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Subscription error:', error);
      throw error;
    }
  }
}

export const nayapayClient = new NayaPayClient({
  merchantId: import.meta.env.VITE_NAYAPAY_MERCHANT_ID!,
  environment: import.meta.env.VITE_NAYAPAY_ENVIRONMENT as 'sandbox' | 'production',
});
```

### Create NayaPay Payment Component
```typescript
// src/components/NayaPayCheckout.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { nayapayClient } from '../lib/nayapay';

type NayaPayCheckoutProps = {
  planId: string;
  planName: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly';
  onSuccess: () => void;
};

export default function NayaPayCheckout({ 
  planId, 
  planName, 
  amount, 
  billingCycle, 
  onSuccess 
}: NayaPayCheckoutProps) {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet'>('card');

  const handlePayment = async () => {
    setLoading(true);
    try {
      toast.loading('Processing payment...', { id: 'payment' });

      const paymentData = {
        planId,
        amount,
        customerEmail: 'user@example.com', // Get from auth context
        customerName: 'User Name', // Get from auth context
      };

      const result = await nayapayClient.createPayment(paymentData);
      
      if (result.paymentUrl) {
        // Redirect to NayaPay Arc payment page
        window.location.href = result.paymentUrl;
      } else {
        throw new Error('Payment URL not received');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.', { id: 'payment' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubscription = async () => {
    setLoading(true);
    try {
      toast.loading('Creating subscription...', { id: 'subscription' });

      const subscriptionData = {
        planId,
        amount,
        billingCycle,
        customerEmail: 'user@example.com', // Get from auth context
        customerName: 'User Name', // Get from auth context
      };

      const result = await nayapayClient.createSubscription(subscriptionData);
      
      if (result.paymentUrl) {
        // Redirect to NayaPay Arc subscription page
        window.location.href = result.paymentUrl;
      } else {
        throw new Error('Subscription URL not received');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      toast.error('Subscription failed. Please try again.', { id: 'subscription' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Payment Method Selection */}
      <div className="flex gap-4">
        <button
          onClick={() => setPaymentMethod('card')}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
            paymentMethod === 'card'
              ? 'bg-brand text-white shadow-lg shadow-brand/20'
              : 'border border-neutral-200 bg-white/70 text-neutral-700'
          }`}
        >
          💳 Card Payment
        </button>
        <button
          onClick={() => setPaymentMethod('wallet')}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
            paymentMethod === 'wallet'
              ? 'bg-brand text-white shadow-lg shadow-brand/20'
              : 'border border-neutral-200 bg-white/70 text-neutral-700'
          }`}
        >
          📱 Wallet Payment
        </button>
      </div>

      {/* Payment Button */}
      <motion.button
        onClick={billingCycle === 'monthly' ? handlePayment : handleSubscription}
        disabled={loading}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full rounded-xl bg-brand px-4 py-3 text-white font-medium shadow-lg shadow-brand/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Processing...
          </div>
        ) : (
          `Pay ${amount} PKR for ${planName}`
        )}
      </motion.button>

      {/* Payment Methods Info */}
      <div className="text-xs text-neutral-500 text-center">
        Supports Visa, MasterCard, UnionPay, and Pakistani wallets
      </div>
    </div>
  );
}
```

### Update Pricing Page
```typescript
// src/pages/PricingPage.tsx
import NayaPayCheckout from '../components/NayaPayCheckout';

// Replace StripeCheckout with NayaPayCheckout
<NayaPayCheckout
  planId={plan.stripePriceId} // Rename to planId
  planName={plan.name}
  amount={plan.price}
  billingCycle="monthly"
  onSuccess={() => {
    toast.success(`Welcome to ${plan.name}! Redirecting to app...`)
    setTimeout(() => {
      window.location.href = '/app'
    }, 2000)
  }}
/>
```

## Step 4: Environment Configuration

### Frontend Environment Variables
```env
VITE_NAYAPAY_MERCHANT_ID=your-merchant-id
VITE_NAYAPAY_ENVIRONMENT=sandbox
VITE_API_BASE_URL=https://your-function-app.azurewebsites.net/api
```

### Backend Environment Variables
```env
NAYAPAY_MERCHANT_ID=your-merchant-id
NAYAPAY_API_KEY=your-api-key
NAYAPAY_SECRET_KEY=your-secret-key
FRONTEND_URL=https://your-app.azurestaticapps.net
BACKEND_URL=https://your-function-app.azurewebsites.net
```

## Step 5: Testing

### Test Cards (Sandbox)
- **Visa**: 4111111111111111
- **MasterCard**: 5555555555554444
- **UnionPay**: 6221558812340000

### Test Wallets
- **JazzCash**: Test wallet credentials
- **EasyPaisa**: Test wallet credentials

### Test Payment Flow
1. Select plan on pricing page
2. Choose payment method (card/wallet)
3. Complete payment on NayaPay Arc
4. Verify webhook received
5. Check user plan updated

## Step 6: Production Deployment

### Update Environment Variables
```bash
az functionapp config appsettings set \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --settings \
    "NAYAPAY_MERCHANT_ID=your-live-merchant-id" \
    "NAYAPAY_API_KEY=your-live-api-key" \
    "NAYAPAY_SECRET_KEY=your-live-secret-key" \
    "FRONTEND_URL=https://your-app.azurestaticapps.net" \
    "BACKEND_URL=https://your-function-app.azurewebsites.net"
```

### Configure Production Webhook
1. Update webhook URL in NayaPay Arc dashboard
2. Test webhook delivery
3. Monitor payment events

## Security Best Practices

1. **PCI Compliance**: Card data handled by NayaPay Arc
2. **API Security**: Keys stored in Azure Key Vault
3. **Webhook Security**: Verify signatures
4. **HTTPS**: All endpoints secured
5. **Monitoring**: Set up payment monitoring

## Compliance Requirements

1. **Privacy Policy**: Update with NayaPay Arc integration
2. **Refund Policy**: Implement refund handling
3. **Billing Policy**: Clear billing terms
4. **Data Protection**: GDPR compliance
5. **Audit Trail**: Payment logging

## Troubleshooting

### Common Issues
1. **Payment Failures**: Check API credentials
2. **Webhook Issues**: Verify signature validation
3. **Redirect Problems**: Check return URLs
4. **Currency Issues**: Ensure PKR amounts

### Debug Steps
1. Check NayaPay Arc dashboard
2. Monitor Function App logs
3. Test with sandbox environment
4. Verify webhook delivery
