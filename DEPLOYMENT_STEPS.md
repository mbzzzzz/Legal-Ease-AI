# LegalEase AI - Step-by-Step Deployment Guide

## Prerequisites Setup

### 1. Install Azure CLI
```bash
# Download and install Azure CLI from:
# https://docs.microsoft.com/en-us/cli/azure/install-azure-cli

# Or use PowerShell:
Invoke-WebRequest -Uri https://aka.ms/installazurecliwindows -OutFile .\AzureCLI.msi
Start-Process msiexec.exe -Wait -ArgumentList '/I AzureCLI.msi /quiet'
```

### 2. Login to Azure
```bash
az login
```

## Step 1: Create Azure Resources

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

## Step 2: Configure Environment Variables

### Get Storage Connection String
```bash
az storage account show-connection-string \
  --name legaleasestorage \
  --resource-group legal-ease-rg
```

### Get OpenAI Endpoint and Key
```bash
# Get endpoint
az cognitiveservices account show \
  --name legal-ease-openai \
  --resource-group legal-ease-rg \
  --query "properties.endpoint"

# Get key
az cognitiveservices account keys list \
  --name legal-ease-openai \
  --resource-group legal-ease-rg
```

### Set Function App Settings
```bash
az functionapp config appsettings set \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --settings \
    "AZURE_OPENAI_API_KEY=your-openai-key" \
    "AZURE_OPENAI_ENDPOINT=your-openai-endpoint" \
    "AZURE_STORAGE_CONNECTION_STRING=your-storage-connection-string"
```

## Step 3: Deploy Backend

### Navigate to API folder
```bash
cd api
```

### Install dependencies
```bash
npm install
```

### Deploy Functions
```bash
func azure functionapp publish legal-ease-functions
```

## Step 4: Deploy Frontend

### Build the project
```bash
cd ..
npm run build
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

## Step 5: Configure CORS

1. Go to Azure Portal
2. Navigate to your Function App
3. Go to CORS settings
4. Add your Static Web App domain
5. Enable credentials

## Step 6: Test Deployment

1. Visit your Static Web App URL
2. Test file upload
3. Test analysis
4. Test chat functionality
5. Test download

## Troubleshooting

### Common Issues:
- **CORS Errors**: Check CORS configuration in Function App
- **Authentication Issues**: Verify B2C configuration
- **File Upload Issues**: Check storage connection string
- **AI Analysis Issues**: Verify OpenAI configuration

### Useful Commands:
```bash
# Check Function App logs
az functionapp logs tail --name legal-ease-functions --resource-group legal-ease-rg

# Check Static Web App logs
az staticwebapp logs --name legal-ease-web --resource-group legal-ease-rg
```
