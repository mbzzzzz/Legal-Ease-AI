# LegalEase AI Deployment Guide

This guide covers deploying LegalEase AI to Azure with all required services.

## Prerequisites

- Azure subscription
- Azure CLI installed
- Node.js 18+
- Git

## 1. Azure Resources Setup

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

## 2. Configure Azure AD B2C

1. **Create B2C Tenant**:
   - Go to Azure Portal → Azure AD B2C
   - Create new tenant
   - Note tenant ID and domain

2. **Register Application**:
   - Create new app registration
   - Set redirect URIs for your domain
   - Note client ID and secret

3. **Create User Flows**:
   - Sign up and sign in flow
   - Password reset flow

## 3. Deploy Backend (Azure Functions)

1. **Navigate to backend**:
   ```bash
   cd api
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables** in Azure Portal:
   - `AZURE_OPENAI_API_KEY`: From your OpenAI service
   - `AZURE_OPENAI_ENDPOINT`: From your OpenAI service
   - `AZURE_STORAGE_CONNECTION_STRING`: From your storage account
   - `AZURE_AD_B2C_TENANT_ID`: From your B2C tenant
   - `AZURE_AD_B2C_CLIENT_ID`: From your app registration

4. **Deploy functions**:
   ```bash
   func azure functionapp publish legal-ease-functions
   ```

## 4. Deploy Frontend (Static Web App)

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Deploy using Azure CLI**:
   ```bash
   az staticwebapp deploy \
     --name legal-ease-web \
     --resource-group legal-ease-rg \
     --source-location . \
     --app-location . \
     --output-location dist
   ```

3. **Configure environment variables**:
   - Set `VITE_API_BASE_URL` to your Functions URL
   - Set `VITE_B2C_TENANT_ID` to your B2C tenant ID
   - Set `VITE_B2C_CLIENT_ID` to your B2C client ID

## 5. Configure CORS

1. **In Azure Portal**:
   - Go to your Function App
   - Navigate to CORS settings
   - Add your Static Web App domain
   - Enable credentials

## 6. Set Up Monitoring

1. **Application Insights**:
   ```bash
   az monitor app-insights component create \
     --app legal-ease-insights \
     --resource-group legal-ease-rg \
     --location eastus
   ```

2. **Connect to Function App**:
   - Link Application Insights to your Function App
   - Enable logging and monitoring

## 7. Security Configuration

1. **Enable HTTPS**:
   - All endpoints use HTTPS by default
   - Configure custom domain with SSL

2. **Storage Security**:
   - Enable encryption at rest
   - Configure access policies
   - Set up backup retention

3. **API Security**:
   - Implement rate limiting
   - Add request validation
   - Configure authentication middleware

## 8. Testing Deployment

1. **Test Frontend**:
   - Visit your Static Web App URL
   - Verify all pages load correctly
   - Test authentication flow

2. **Test Backend**:
   - Test file upload endpoint
   - Test analysis endpoint
   - Test chat endpoint
   - Verify error handling

3. **Test Integration**:
   - Upload a test PDF
   - Verify analysis works
   - Test chat functionality
   - Test download feature

## 9. Production Checklist

- [ ] All environment variables set
- [ ] CORS configured correctly
- [ ] Authentication working
- [ ] File upload/analysis working
- [ ] Error handling in place
- [ ] Monitoring configured
- [ ] Backup strategy in place
- [ ] Security measures implemented
- [ ] Performance optimized
- [ ] Documentation updated

## 10. Maintenance

1. **Regular Updates**:
   - Update dependencies monthly
   - Monitor security advisories
   - Apply security patches

2. **Monitoring**:
   - Check Application Insights regularly
   - Monitor usage and costs
   - Set up alerts for errors

3. **Backup**:
   - Regular database backups
   - Storage account backups
   - Configuration backups

## Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Check CORS configuration
   - Verify domain names
   - Check credentials setting

2. **Authentication Issues**:
   - Verify B2C configuration
   - Check redirect URIs
   - Verify client ID/secret

3. **File Upload Issues**:
   - Check storage connection string
   - Verify blob permissions
   - Check file size limits

4. **AI Analysis Issues**:
   - Verify OpenAI configuration
   - Check API quotas
   - Monitor rate limits

### Support

- Check Azure documentation
- Review function logs
- Monitor Application Insights
- Contact Azure support if needed
