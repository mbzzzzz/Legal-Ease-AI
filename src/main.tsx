import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import Toaster from './components/Toaster'

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/app', async lazy() { const m = await import('./pages/AppPage.tsx'); return { Component: m.default } } },
  { path: '/pricing', async lazy() { const m = await import('./pages/PricingPage.tsx'); return { Component: m.default } } },
  { path: '/payment-success', async lazy() { const m = await import('./pages/PaymentSuccess.tsx'); return { Component: m.default } } },
  { path: '/subscription-success', async lazy() { const m = await import('./pages/PaymentSuccess.tsx'); return { Component: m.default } } },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster />
  </StrictMode>,
)
