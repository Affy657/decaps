import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ComponentProps } from 'react'
import { RouterProvider } from 'react-router'
import { currentSimulation } from '@/shared/simulation/simulation'

type AppProps = {
  readonly queryClient: QueryClient
  readonly router: ComponentProps<typeof RouterProvider>['router']
  readonly onError: (error: unknown) => void
}

export function App({ queryClient, router, onError }: AppProps) {
  const reportReal = (error: unknown) => {
    if (currentSimulation() === null) onError(error)
  }
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} useTransitions={false} onError={reportReal} />
    </QueryClientProvider>
  )
}
