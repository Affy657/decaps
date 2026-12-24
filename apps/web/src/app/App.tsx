import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { createQueryClient } from '@/shared/api/queryClient'
import { routes } from './routes'

const queryClient = createQueryClient()
const router = createBrowserRouter(routes)

type AppProps = {
  readonly onError: (error: unknown) => void
}

export function App({ onError }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} onError={(error) => onError(error)} />
    </QueryClientProvider>
  )
}
