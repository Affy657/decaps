import { MutationCache, onlineManager, QueryCache, QueryClient } from '@tanstack/react-query'
import { currentSimulation, isNetworkThere } from '../simulation/simulation'
import { ApiError, TooLongError } from './errors'

const MAX_RETRIES = 2
const FIRST_SERVER_ERROR = 500
const UNAUTHORIZED = 401

export const PROFILE_KEY = ['profile']

export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof TooLongError || currentSimulation() !== null) return false
  if (error instanceof ApiError && error.status < FIRST_SERVER_ERROR) return false
  return failureCount < MAX_RETRIES
}

export function createQueryClient(): QueryClient {
  onlineManager.setOnline(isNetworkThere())
  const askWhoIsSignedIn = (error: unknown) => {
    if (!(error instanceof ApiError)) return
    if (error.status === UNAUTHORIZED || error.code === 'accountSuspended') {
      void client.invalidateQueries({ queryKey: PROFILE_KEY })
    }
  }
  const client = new QueryClient({
    queryCache: new QueryCache({ onError: askWhoIsSignedIn }),
    mutationCache: new MutationCache({ onError: askWhoIsSignedIn }),
    defaultOptions: { queries: { retry: shouldRetry, refetchOnWindowFocus: false } },
  })
  return client
}
