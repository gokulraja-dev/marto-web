import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { Toaster } from '@/components/ui/toaster'
import { SessionBootstrap } from '@/features/auth'
import { queryClient } from '@/lib/query-client'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <SessionBootstrap>{children}</SessionBootstrap>
        <Toaster />
      </MotionConfig>
    </QueryClientProvider>
  )
}
