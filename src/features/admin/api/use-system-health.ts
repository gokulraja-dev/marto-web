import { useQuery } from '@tanstack/react-query'
import { fetchDatabaseHealth } from './admin-api'

/** Polls the API's database health check once a minute while the admin portal is open. */
export function useSystemHealth() {
  return useQuery({
    queryKey: ['admin', 'health'],
    queryFn: fetchDatabaseHealth,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  })
}
