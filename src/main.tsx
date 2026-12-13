import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { ErrorBoundary } from '@/components/error-boundary'
import { installSessionInterceptors } from '@/features/auth'
import { router } from '@/app/router'
import '@/styles/index.css'

installSessionInterceptors()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </ErrorBoundary>
  </StrictMode>,
)
