# NayaPay Arc Deployment Guide for LegalEase AI

## Overview

This guide covers the complete deployment of LegalEase AI with NayaPay Arc payment integration, replacing Stripe for Pakistan's leading payment gateway.

## Prerequisites

- Azure subscription
- NayaPay Arc merchant account
- Node.js 18+
- Azure CLI

## Step 1: NayaPay Arc Account Setup

### Create Merchant Account
1. Visit [NayaPay Arc](https://arc.nayapay.com)
2. Register for merchant account
3. Complete KYC verification
4. Get API credentials from dashboard

### Required Credentials
- **Merchant ID**: Your unique merchant identifier
- **API Key**: For authentication
- **Secret Key**: For webhook verification
- **Webhook URL**: Your Azure Function endpoint

## Step 2: Azure Resources Setup

### Create Resource Group
```bash
az group create --name legal-ease-rg --location eastus
```

### Create Storage Account
```bash
az storage account create \
  --name legaleasestorage \
  --resource-group legal-ease-rg \
  --location eastus \
  --sku Standard_LRS
```

### Create Azure OpenAI Service
```bash
az cognitiveservices account create \
  --name legal-ease-openai \
  --resource-group legal-ease-rg \
  --location eastus \
  --kind OpenAI \
  --sku S0
```

### Create Function App
```bash
az functionapp create \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --storage-account legaleasestorage \
  --runtime node \
  --runtime-version 18
```

### Create Static Web App
```bash
az staticwebapp create \
  --name legal-ease-web \
  --resource-group legal-ease-rg \
  --location eastus
```

## Step 3: Configure Environment Variables

### Frontend Environment Variables
```bash
# Set in Static Web App configuration
VITE_API_BASE_URL=https://legal-ease-functions.azurewebsites.net/api
VITE_B2C_TENANT_ID=your-tenant-id
VITE_B2C_CLIENT_ID=your-client-id
VITE_NAYAPAY_MERCHANT_ID=your-nayapay-merchant-id
VITE_NAYAPAY_ENVIRONMENT=production
```

### Backend Environment Variables
```bash
az functionapp config appsettings set \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --settings \
    "AZURE_OPENAI_API_KEY=your-openai-key" \
    "AZURE_OPENAI_ENDPOINT=your-openai-endpoint" \
    "AZURE_STORAGE_CONNECTION_STRING=your-storage-connection-string" \
    "AZURE_AD_B2C_TENANT_ID=your-tenant-id" \
    "AZURE_AD_B2C_CLIENT_ID=your-client-id" \
    "NAYAPAY_MERCHANT_ID=your-nayapay-merchant-id" \
    "NAYAPAY_API_KEY=your-nayapay-api-key" \
    "NAYAPAY_SECRET_KEY=your-nayapay-secret-key" \
    "FRONTEND_URL=https://legal-ease-web.azurestaticapps.net" \
    "BACKEND_URL=https://legal-ease-functions.azurewebsites.net"
```

## Step 4: Deploy Backend

### Install Dependencies
```bash
cd api
npm install
```

### Deploy Functions
```bash
func azure functionapp publish legal-ease-functions
```

### Verify Deployment
```bash
# Test payment endpoint
curl -X POST https://legal-ease-functions.azurewebsites.net/api/payment \
  -H "Content-Type: application/json" \
  -d '{"planId":"starter","amount":2900,"customerEmail":"test@example.com","customerName":"Test User"}'
```

## Step 5: Deploy Frontend

### Build Application
```bash
npm run build:prod
```

### Deploy to Static Web App
```bash
az staticwebapp deploy \
  --name legal-ease-web \
  --resource-group legal-ease-rg \
  --source-location . \
  --app-location . \
  --output-location dist
```

## Step 6: Configure NayaPay Arc Webhooks

### Set Webhook URL in NayaPay Arc Dashboard
1. Login to NayaPay Arc dashboard
2. Go to Webhooks section
3. Add webhook URL: `https://legal-ease-functions.azurewebsites.net/api/nayapay-webhook`
4. Select events:
   - `payment.success`
   - `payment.failed`
   - `subscription.created`
   - `subscription.updated`
   - `subscription.cancelled`

### Test Webhook
```bash
# Test webhook delivery
curl -X POST https://legal-ease-functions.azurewebsites.net/api/nayapay-webhook \
  -H "Content-Type: application/json" \
  -H "x-nayapay-signature: test-signature" \
  -d '{"type":"payment.success","data":{"payment_id":"test-123"}}'
```

## Step 7: Configure CORS

### Update Function App CORS
```bash
az functionapp cors add \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --allowed-origins "https://legal-ease-web.azurestaticapps.net"
```

## Step 8: Test Payment Flow

### Test Cards (Sandbox)
- **Visa**: 4111111111111111
- **MasterCard**: 5555555555554444
- **UnionPay**: 6221558812340000

### Test Wallets
- **JazzCash**: Test credentials
- **EasyPaisa**: Test credentials

### Test Flow
1. Visit pricing page
2. Select plan
3. Choose payment method
4. Complete payment on NayaPay Arc
5. Verify webhook received
6. Check user plan updated

## Step 9: Production Configuration

### Update to Production Environment
```bash
# Update environment variables
az functionapp config appsettings set \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --settings \
    "NAYAPAY_MERCHANT_ID=your-live-merchant-id" \
    "NAYAPAY_API_KEY=your-live-api-key" \
    "NAYAPAY_SECRET_KEY=your-live-secret-key"
```

### Update Frontend Environment
```bash
# Update Static Web App settings
az staticwebapp appsettings set \
  --name legal-ease-web \
  --resource-group legal-ease-rg \
  --setting-names "VITE_NAYAPAY_ENVIRONMENT=production"
```

## Step 10: Monitoring and Security

### Set Up Application Insights
```bash
az monitor app-insights component create \
  --app legal-ease-insights \
  --resource-group legal-ease-rg \
  --location eastus
```

### Configure Monitoring
1. Link Application Insights to Function App
2. Set up payment monitoring
3. Configure alerts for failed payments
4. Monitor webhook delivery

### Security Best Practices
1. **API Keys**: Store in Azure Key Vault
2. **Webhook Security**: Verify signatures
3. **HTTPS**: All endpoints secured
4. **Rate Limiting**: Implement for payment endpoints
5. **Audit Logging**: Log all payment events

## Step 11: Compliance and Legal

### Update Privacy Policy
- Add NayaPay Arc data processing
- Include payment data handling
- Specify data retention policies

### Add Refund Policy
- Define refund conditions
- Set up refund processing
- Document refund procedures

### Billing Policy
- Clear billing terms
- Subscription cancellation policy
- Payment failure handling

## Step 12: Testing and Validation

### Payment Testing
1. Test all payment methods
2. Verify webhook processing
3. Test subscription management
4. Validate error handling

### Security Testing
1. Test webhook signature validation
2. Verify API key security
3. Test CORS configuration
4. Validate HTTPS enforcement

### Performance Testing
1. Test payment processing speed
2. Verify webhook response times
3. Test concurrent payments
4. Validate error recovery

## Troubleshooting

### Common Issues

1. **Payment Failures**
   - Check API credentials
   - Verify merchant account status
   - Check payment method support

2. **Webhook Issues**
   - Verify webhook URL
   - Check signature validation
   - Monitor webhook delivery

3. **CORS Errors**
   - Check CORS configuration
   - Verify domain names
   - Test from different origins

4. **Authentication Issues**
   - Verify B2C configuration
   - Check token validation
   - Test user flows

### Debug Steps

1. Check Function App logs
2. Monitor Application Insights
3. Test with NayaPay Arc sandbox
4. Verify environment variables
5. Check webhook delivery

## Success Metrics

- ✅ Payment processing working
- ✅ Webhook events received
- ✅ User plans updated
- ✅ CORS configured
- ✅ Security measures in place
- ✅ Monitoring active
- ✅ Compliance requirements met

## Go-Live Checklist

- [ ] All Azure resources created
- [ ] Environment variables configured
- [ ] Backend deployed and tested
- [ ] Frontend deployed and tested
- [ ] NayaPay Arc webhooks configured
- [ ] Payment flow tested
- [ ] Security measures implemented
- [ ] Monitoring configured
- [ ] Legal policies updated
- [ ] Team trained on new system

## Support and Maintenance

### Regular Tasks
- Monitor payment success rates
- Check webhook delivery
- Update API keys if needed
- Review security logs
- Update documentation

### Emergency Procedures
- Payment system failure
- Webhook delivery issues
- Security incidents
- API key compromise
- System downtime

## Next Steps

1. **Launch**: Deploy to production
2. **Monitor**: Set up comprehensive monitoring
3. **Optimize**: Improve based on usage data
4. **Scale**: Add more payment methods
5. **Expand**: Add new features and plans
