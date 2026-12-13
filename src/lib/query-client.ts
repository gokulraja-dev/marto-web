import { QueryClient } from '@tanstack/react-query'
import { isNotFound } from '@/lib/errors'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // A 404 is a definitive answer; don't retry it.
      retry: (failureCount, error) => !isNotFound(error) && failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
})
