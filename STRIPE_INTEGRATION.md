# Stripe Integration Guide for LegalEase AI

## Prerequisites

- Stripe account (test and live)
- Stripe CLI installed
- Node.js 18+
- Azure Functions backend

## Step 1: Stripe Account Setup

### Create Stripe Account
1. Go to [stripe.com](https://stripe.com)
2. Create account (test and live)
3. Get API keys from dashboard

### Install Stripe CLI
```bash
# Windows (PowerShell)
Invoke-WebRequest -Uri "https://github.com/stripe/stripe-cli/releases/latest/download/stripe_1.x.x_windows_x86_64.zip" -OutFile "stripe-cli.zip"
Expand-Archive -Path "stripe-cli.zip" -DestinationPath "C:\stripe-cli"

# Add to PATH
$env:PATH += ";C:\stripe-cli"
```

## Step 2: Backend Integration

### Install Stripe SDK
```bash
cd api
npm install stripe
```

### Create Stripe Service
```typescript
// api/src/shared/stripe.ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export { stripe };

export async function createCustomer(email: string, name: string) {
  return await stripe.customers.create({
    email,
    name,
    metadata: {
      source: 'legalease-ai',
    },
  });
}

export async function createSubscription(customerId: string, priceId: string) {
  return await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
  });
}

export async function createCheckoutSession(customerId: string, priceId: string) {
  return await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/pricing`,
  });
}
```

### Create Stripe Webhook Handler
```typescript
// api/src/stripe-webhook/index.ts
import { AzureFunction, Context, HttpRequest } from '@azure/functions';
import { stripe } from '../shared/stripe';

const httpTrigger: AzureFunction = async (context: Context, req: HttpRequest) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    context.res = { status: 400, body: `Webhook signature verification failed` };
    return;
  }

  switch (event.type) {
    case 'customer.subscription.created':
      const subscription = event.data.object;
      // Handle subscription creation
      break;
    
    case 'customer.subscription.updated':
      const updatedSubscription = event.data.object;
      // Handle subscription update
      break;
    
    case 'customer.subscription.deleted':
      const deletedSubscription = event.data.object;
      // Handle subscription cancellation
      break;
    
    case 'invoice.payment_succeeded':
      const invoice = event.data.object;
      // Handle successful payment
      break;
    
    case 'invoice.payment_failed':
      const failedInvoice = event.data.object;
      // Handle failed payment
      break;
  }

  context.res = { status: 200, body: 'Webhook processed' };
};

export default httpTrigger;
```

### Create Subscription Management Endpoints
```typescript
// api/src/subscription/index.ts
import { AzureFunction, Context, HttpRequest } from '@azure/functions';
import { createCustomer, createCheckoutSession } from '../shared/stripe';

const httpTrigger: AzureFunction = async (context: Context, req: HttpRequest) => {
  if (req.method === 'POST') {
    const { email, name, priceId } = req.body;
    
    try {
      // Create or get customer
      const customer = await createCustomer(email, name);
      
      // Create checkout session
      const session = await createCheckoutSession(customer.id, priceId);
      
      context.res = {
        status: 200,
        body: { sessionId: session.id, url: session.url }
      };
    } catch (error) {
      context.res = { status: 500, body: 'Error creating subscription' };
    }
  }
};

export default httpTrigger;
```

## Step 3: Frontend Integration

### Install Stripe SDK
```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
```

### Create Stripe Provider
```typescript
// src/lib/stripe.ts
import { loadStripe } from '@stripe/stripe-js';

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY!);
```

### Create Payment Component
```typescript
// src/components/StripeCheckout.tsx
import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import toast from 'react-hot-toast';

type StripeCheckoutProps = {
  priceId: string;
  planName: string;
  onSuccess: () => void;
};

export default function StripeCheckout({ priceId, planName, onSuccess }: StripeCheckoutProps) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId,
          planName,
          email: 'user@example.com', // Get from auth context
          name: 'User Name', // Get from auth context
        }),
      });

      const { sessionId, url } = await response.json();
      
      if (url) {
        window.location.href = url;
      } else {
        const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY!);
        await stripe?.redirectToCheckout({ sessionId });
      }
    } catch (error) {
      toast.error('Failed to start checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className="w-full rounded-xl bg-brand px-4 py-3 text-white font-medium shadow-lg shadow-brand/20 transition-all hover:scale-[1.02] disabled:opacity-50"
    >
      {loading ? 'Processing...' : `Subscribe to ${planName}`}
    </button>
  );
}
```

### Update Pricing Page
```typescript
// src/pages/PricingPage.tsx
import StripeCheckout from '../components/StripeCheckout';

// Add to each plan card:
<StripeCheckout
  priceId={plan.stripePriceId}
  planName={plan.name}
  onSuccess={() => {
    toast.success('Subscription created successfully!');
    // Redirect to app or update UI
  }}
/>
```

## Step 4: Environment Configuration

### Frontend Environment Variables
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_API_BASE_URL=https://your-function-app.azurewebsites.net/api
```

### Backend Environment Variables
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://your-app.azurestaticapps.net
```

## Step 5: Webhook Configuration

### Set Up Webhook Endpoint
```bash
# Login to Stripe CLI
stripe login

# Forward events to local development
stripe listen --forward-to localhost:7071/api/stripe-webhook

# Get webhook secret
stripe listen --print-secret
```

### Configure Production Webhook
1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-function-app.azurewebsites.net/api/stripe-webhook`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy webhook secret to environment variables

## Step 6: Usage Tracking Integration

### Create Usage Tracking Service
```typescript
// api/src/usage/index.ts
import { AzureFunction, Context, HttpRequest } from '@azure/functions';

const httpTrigger: AzureFunction = async (context: Context, req: HttpRequest) => {
  const { userId, action } = req.body;
  
  // Track usage based on subscription plan
  const usage = await trackUsage(userId, action);
  
  // Check if user has exceeded limits
  const hasExceeded = await checkUsageLimits(userId, usage);
  
  if (hasExceeded) {
    context.res = { status: 429, body: 'Usage limit exceeded' };
    return;
  }
  
  context.res = { status: 200, body: usage };
};

export default httpTrigger;
```

### Update Frontend Usage Tracking
```typescript
// src/components/UsageTracker.tsx
// Add real-time usage tracking
const trackUsage = async (action: string) => {
  await fetch('/api/usage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, userId: user.id }),
  });
};
```

## Step 7: Testing

### Test Stripe Integration
1. Use Stripe test cards:
   - Success: `4242424242424242`
   - Decline: `4000000000000002`
   - 3D Secure: `4000002500003155`

2. Test subscription flows:
   - Create subscription
   - Update subscription
   - Cancel subscription
   - Handle failed payments

### Test Webhook Events
```bash
# Test webhook locally
stripe trigger customer.subscription.created
stripe trigger invoice.payment_succeeded
```

## Step 8: Production Deployment

### Update Environment Variables
```bash
# Set production Stripe keys
az functionapp config appsettings set \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --settings \
    "STRIPE_SECRET_KEY=sk_live_..." \
    "STRIPE_WEBHOOK_SECRET=whsec_..." \
    "FRONTEND_URL=https://your-app.azurestaticapps.net"
```

### Configure Production Webhook
1. Update webhook endpoint to production URL
2. Test webhook delivery
3. Monitor webhook events

## Security Best Practices

1. **API Keys**: Store in Azure Key Vault
2. **Webhook Security**: Verify webhook signatures
3. **HTTPS**: Always use HTTPS in production
4. **Rate Limiting**: Implement rate limiting
5. **Monitoring**: Set up Stripe monitoring

## Troubleshooting

### Common Issues
1. **Webhook Failures**: Check endpoint URL and signature
2. **Payment Failures**: Verify card details and 3D Secure
3. **Subscription Issues**: Check customer and price IDs
4. **CORS Errors**: Configure CORS for Stripe domains

### Debug Steps
1. Check Stripe Dashboard for events
2. Monitor Function App logs
3. Test with Stripe CLI
4. Verify environment variables
