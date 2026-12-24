import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

export function withRouter(element: ReactNode, path = '/') {
  const router = createMemoryRouter(
    [
      { path: '/before', element: 'The screen before' },
      { path, element },
      { path: '*', element: 'Elsewhere' },
    ],
    { initialEntries: ['/before', path] },
  )
  return { router, screen: <RouterProvider router={router} /> }
}
