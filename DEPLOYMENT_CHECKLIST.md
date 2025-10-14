# LegalEase AI - Deployment Checklist

## Pre-Deployment Setup

### ✅ Azure Account Setup
- [ ] Azure subscription active
- [ ] Azure CLI installed and logged in
- [ ] Required permissions for resource creation

### ✅ Development Environment
- [ ] Node.js 18+ installed
- [ ] npm/yarn installed
- [ ] Git repository set up
- [ ] Application tested locally

## Step 1: Azure Resources Creation

### ✅ Resource Group
- [ ] Create resource group: `legal-ease-rg`
- [ ] Set location: `eastus`

### ✅ Storage Account
- [ ] Create storage account: `legaleasestorage`
- [ ] Get connection string
- [ ] Enable blob storage

### ✅ Azure OpenAI Service
- [ ] Create OpenAI service: `legal-ease-openai`
- [ ] Get API key and endpoint
- [ ] Deploy GPT-4 model

### ✅ Function App
- [ ] Create Function App: `legal-ease-functions`
- [ ] Set runtime: Node.js 18
- [ ] Link to storage account

### ✅ Static Web App
- [ ] Create Static Web App: `legal-ease-web`
- [ ] Get deployment token
- [ ] Configure build settings

## Step 2: Environment Configuration

### ✅ Function App Settings
- [ ] `AZURE_OPENAI_API_KEY`
- [ ] `AZURE_OPENAI_ENDPOINT`
- [ ] `AZURE_STORAGE_CONNECTION_STRING`
- [ ] `AZURE_AD_B2C_TENANT_ID`
- [ ] `AZURE_AD_B2C_CLIENT_ID`

### ✅ Static Web App Settings
- [ ] `VITE_API_BASE_URL`
- [ ] `VITE_B2C_TENANT_ID`
- [ ] `VITE_B2C_CLIENT_ID`

## Step 3: Backend Deployment

### ✅ Prepare Backend
- [ ] Navigate to `api/` directory
- [ ] Install dependencies: `npm install`
- [ ] Test locally: `func start`

### ✅ Deploy Functions
- [ ] Deploy: `func azure functionapp publish legal-ease-functions`
- [ ] Verify deployment success
- [ ] Test endpoints

## Step 4: Frontend Deployment

### ✅ Prepare Frontend
- [ ] Install dependencies: `npm install`
- [ ] Build production: `npm run build:prod`
- [ ] Verify build output in `dist/`

### ✅ Deploy Static Web App
- [ ] Deploy: `az staticwebapp deploy`
- [ ] Verify deployment success
- [ ] Test application

## Step 5: Configuration

### ✅ CORS Setup
- [ ] Configure CORS in Function App
- [ ] Add Static Web App domain
- [ ] Enable credentials

### ✅ Authentication Setup
- [ ] Configure Azure AD B2C
- [ ] Set up user flows
- [ ] Test authentication

## Step 6: Testing

### ✅ Functionality Tests
- [ ] File upload works
- [ ] AI analysis works
- [ ] Chat functionality works
- [ ] Download works
- [ ] Authentication works

### ✅ Performance Tests
- [ ] Page load times acceptable
- [ ] API response times acceptable
- [ ] Error handling works

### ✅ Security Tests
- [ ] HTTPS enabled
- [ ] Authentication required
- [ ] File validation works
- [ ] Error messages don't leak info

## Step 7: Monitoring Setup

### ✅ Application Insights
- [ ] Enable Application Insights
- [ ] Configure logging
- [ ] Set up alerts

### ✅ Monitoring
- [ ] Set up health checks
- [ ] Configure error tracking
- [ ] Set up performance monitoring

## Step 8: Production Readiness

### ✅ Documentation
- [ ] Update README with production URLs
- [ ] Document environment variables
- [ ] Create user guide

### ✅ Backup Strategy
- [ ] Configure storage backups
- [ ] Set up database backups
- [ ] Test restore procedures

### ✅ Security Review
- [ ] Review security settings
- [ ] Check for vulnerabilities
- [ ] Validate authentication

## Post-Deployment

### ✅ Go-Live Checklist
- [ ] All tests passing
- [ ] Monitoring active
- [ ] Documentation updated
- [ ] Team notified
- [ ] Backup verified

### ✅ Maintenance Plan
- [ ] Schedule regular updates
- [ ] Plan monitoring reviews
- [ ] Set up support procedures

## Rollback Plan

### ✅ If Issues Occur
- [ ] Document rollback steps
- [ ] Test rollback procedure
- [ ] Have backup ready
- [ ] Notify stakeholders

## Success Criteria

- [ ] Application loads successfully
- [ ] All features work as expected
- [ ] Performance meets requirements
- [ ] Security requirements met
- [ ] Monitoring active
- [ ] Documentation complete
