# Azure AD B2C Setup Guide for LegalEase AI

## Prerequisites

- Azure subscription with B2C tenant access
- Azure CLI installed and logged in
- Application registered in Azure AD B2C

## Step 1: Create Azure AD B2C Tenant

### Option A: Create New B2C Tenant
```bash
# Create B2C tenant
az ad b2c tenant create \
  --tenant-name legal-ease-b2c \
  --display-name "LegalEase AI" \
  --location "United States"
```

### Option B: Use Existing B2C Tenant
```bash
# List existing B2C tenants
az ad b2c tenant list
```

## Step 2: Register Application

### Create App Registration
```bash
# Register the application
az ad app create \
  --display-name "LegalEase AI" \
  --sign-in-audience "AzureADandPersonalMicrosoftAccount" \
  --web-redirect-uris "https://your-app.azurestaticapps.net" "http://localhost:5173"
```

### Get Application Details
```bash
# Get application ID
az ad app list --display-name "LegalEase AI" --query "[0].appId"

# Get tenant ID
az ad b2c tenant list --query "[0].tenantId"
```

## Step 3: Configure User Flows

### Create Sign-up and Sign-in Flow
1. Go to Azure Portal → Azure AD B2C
2. Navigate to "User flows"
3. Click "New user flow"
4. Select "Sign up and sign in"
5. Configure:
   - Name: `B2C_1_signup_signin`
   - Identity providers: Email signup
   - User attributes: Display name, Email address
   - Application claims: Display name, Email addresses

### Create Password Reset Flow
1. Click "New user flow"
2. Select "Password reset"
3. Configure:
   - Name: `B2C_1_password_reset`
   - Identity providers: Reset password using email address
   - Application claims: Email addresses

## Step 4: Configure Application Settings

### Frontend Configuration
Update your `.env` file:
```env
VITE_B2C_TENANT_ID=your-tenant-id
VITE_B2C_CLIENT_ID=your-client-id
VITE_B2C_SIGNUP_SIGNIN_POLICY=B2C_1_signup_signin
VITE_B2C_PASSWORD_RESET_POLICY=B2C_1_password_reset
VITE_B2C_AUTHORITY=https://your-tenant.b2clogin.com/your-tenant.onmicrosoft.com/B2C_1_signup_signin
```

### Backend Configuration
Update your Function App settings:
```bash
az functionapp config appsettings set \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --settings \
    "AZURE_AD_B2C_TENANT_ID=your-tenant-id" \
    "AZURE_AD_B2C_CLIENT_ID=your-client-id" \
    "AZURE_AD_B2C_AUTHORITY=https://your-tenant.b2clogin.com/your-tenant.onmicrosoft.com/B2C_1_signup_signin"
```

## Step 5: Implement Authentication in Frontend

### Install MSAL Library
```bash
npm install @azure/msal-browser @azure/msal-react
```

### Create Authentication Provider
```typescript
// src/auth/AuthProvider.tsx
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';

const msalConfig = {
  auth: {
    clientId: import.meta.env.VITE_B2C_CLIENT_ID,
    authority: import.meta.env.VITE_B2C_AUTHORITY,
    knownAuthorities: [import.meta.env.VITE_B2C_TENANT_ID],
    redirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
};

const pca = new PublicClientApplication(msalConfig);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <MsalProvider instance={pca}>{children}</MsalProvider>;
}
```

### Update Main App
```typescript
// src/main.tsx
import { AuthProvider } from './auth/AuthProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster />
    </AuthProvider>
  </StrictMode>,
);
```

## Step 6: Implement Authentication in Backend

### Install MSAL Library for Backend
```bash
cd api
npm install @azure/msal-node
```

### Create Authentication Middleware
```typescript
// api/src/shared/auth.ts
import { ConfidentialClientApplication } from '@azure/msal-node';

const msalConfig = {
  auth: {
    clientId: process.env.AZURE_AD_B2C_CLIENT_ID!,
    clientSecret: process.env.AZURE_AD_B2C_CLIENT_SECRET!,
    authority: process.env.AZURE_AD_B2C_AUTHORITY!,
  },
};

const cca = new ConfidentialClientApplication(msalConfig);

export async function validateToken(token: string) {
  try {
    const result = await cca.acquireTokenSilent({
      scopes: ['openid', 'profile', 'email'],
      account: null,
    });
    return result;
  } catch (error) {
    throw new Error('Invalid token');
  }
}
```

### Protect API Endpoints
```typescript
// api/src/upload/index.ts
import { validateToken } from '../shared/auth';

export default async function (context: Context, req: HttpRequest) {
  try {
    // Validate authentication
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      context.res = { status: 401, body: 'Unauthorized' };
      return;
    }

    const token = authHeader.replace('Bearer ', '');
    await validateToken(token);

    // Continue with upload logic...
  } catch (error) {
    context.res = { status: 401, body: 'Unauthorized' };
  }
}
```

## Step 7: Test Authentication

### Test Sign-up Flow
1. Navigate to your application
2. Click "Sign In"
3. Click "Sign up now"
4. Create a new account
5. Verify email confirmation

### Test Sign-in Flow
1. Click "Sign In"
2. Enter credentials
3. Verify successful login
4. Check user profile display

### Test Password Reset
1. Click "Sign In"
2. Click "Forgot your password?"
3. Enter email address
4. Check email for reset link
5. Reset password

## Step 8: Configure CORS

### Update Function App CORS
```bash
az functionapp cors add \
  --name legal-ease-functions \
  --resource-group legal-ease-rg \
  --allowed-origins "https://your-app.azurestaticapps.net"
```

## Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Check CORS configuration in Function App
   - Verify redirect URIs in B2C app registration

2. **Authentication Errors**:
   - Verify tenant ID and client ID
   - Check authority URL format
   - Ensure user flows are published

3. **Token Validation Errors**:
   - Check client secret configuration
   - Verify authority URL
   - Ensure proper scopes

### Debug Steps

1. Check browser console for errors
2. Verify network requests in DevTools
3. Check Function App logs
4. Validate B2C configuration in Azure Portal

## Security Best Practices

1. **Use HTTPS**: Always use HTTPS in production
2. **Secure Storage**: Store secrets in Azure Key Vault
3. **Token Validation**: Validate tokens on every request
4. **Rate Limiting**: Implement rate limiting for auth endpoints
5. **Monitoring**: Set up monitoring for authentication events

## Next Steps

After B2C setup is complete:
1. Test all authentication flows
2. Implement user profile management
3. Set up user role-based access control
4. Configure monitoring and logging
5. Prepare for Stripe integration
