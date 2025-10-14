# LegalEase AI

A modern SaaS application for legal document analysis powered by AI.

## Features

- **Document Upload**: Drag-and-drop PDF upload with real-time preview
- **AI Analysis**: Instant contract review with risk detection
- **Interactive Chat**: Ask questions about your contracts
- **Annotated Downloads**: Get marked-up PDFs with findings
- **Usage Tracking**: Monitor your monthly usage limits
- **Authentication**: Secure user sessions with Azure AD B2C
- **Pricing Plans**: Flexible tiers for different needs
- **Modern UI**: Artful, minimal design with smooth animations

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion
- **Backend**: Azure Functions, Azure Blob Storage, Azure OpenAI
- **UI Components**: Custom glass morphism components with animations
- **Authentication**: Azure AD B2C
- **Payments**: Stripe integration (planned)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Azure account (for backend deployment)

### Frontend Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**: http://localhost:5173

### Backend Setup (Azure Functions)

1. **Navigate to backend**:
   ```bash
   cd api
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create `api/local.settings.json`:
   ```json
   {
     "IsEncrypted": false,
     "Values": {
       "AzureWebJobsStorage": "your-storage-connection-string",
       "FUNCTIONS_WORKER_RUNTIME": "node",
       "AZURE_OPENAI_API_KEY": "your-openai-key",
       "AZURE_OPENAI_ENDPOINT": "your-openai-endpoint",
       "AZURE_STORAGE_CONNECTION_STRING": "your-storage-connection-string",
       "AZURE_AD_B2C_TENANT_ID": "your-tenant-id",
       "AZURE_AD_B2C_CLIENT_ID": "your-client-id"
     }
   }
   ```

4. **Run locally**:
   ```bash
   func start
   ```

## Deployment

### Frontend (Azure Static Web Apps)

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Deploy to Azure Static Web Apps**:
   - Create a Static Web App in Azure Portal
   - Connect to your GitHub repository
   - Set build command: `npm run build`
   - Set output directory: `dist`

### Backend (Azure Functions)

1. **Deploy functions**:
   ```bash
   cd api
   func azure functionapp publish your-function-app-name
   ```

2. **Configure application settings**:
   - Set environment variables in Azure Portal
   - Configure CORS for your frontend domain

## Environment Variables

### Frontend
- `VITE_API_BASE_URL`: Backend API base URL

### Backend
- `AZURE_OPENAI_API_KEY`: Azure OpenAI API key
- `AZURE_OPENAI_ENDPOINT`: Azure OpenAI endpoint
- `AZURE_STORAGE_CONNECTION_STRING`: Azure Storage connection string
- `AZURE_AD_B2C_TENANT_ID`: Azure AD B2C tenant ID
- `AZURE_AD_B2C_CLIENT_ID`: Azure AD B2C client ID

## API Endpoints

- `POST /api/upload`: Upload document to blob storage
- `POST /api/analyze`: Analyze document with AI
- `POST /api/annotate`: Generate annotated PDF
- `GET /api/download/{key}`: Download annotated PDF
- `POST /api/chat`: Chat with AI about document

## Pricing Plans

- **Starter**: $29/month - 10 analyses, 50 chat requests
- **Pro**: $99/month - 50 analyses, 200 chat requests
- **Business**: $299/month - 200 analyses, 1000 chat requests
- **Enterprise**: Custom pricing - Unlimited usage

## Usage Limits

Each plan includes monthly usage limits that reset on your billing cycle:
- Document analyses (AI-powered contract review)
- AI chat requests (interactive Q&A)
- Downloads (annotated PDF exports)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details