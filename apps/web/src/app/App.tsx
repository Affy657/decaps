import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ComponentProps } from 'react'
import { RouterProvider } from 'react-router'

type AppProps = {
  readonly queryClient: QueryClient
  readonly router: ComponentProps<typeof RouterProvider>['router']
  readonly onError: (error: unknown) => void
}

export function App({ queryClient, router, onError }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} useTransitions={false} onError={(error) => onError(error)} />
    </QueryClientProvider>
  )
}
