import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { breweryPath, PATHS } from '@/shared/paths'
import { withApp } from '@/shared/test/withApp'
import { BreweryPage } from './BreweryPage'

export function openBreweries(address: string) {
  const router = createMemoryRouter(
    [
      { path: PATHS.collection, element: 'My collection' },
      { path: `${PATHS.collection}/:beerId`, element: 'A beer' },
      { path: breweryPath(':breweryId'), Component: BreweryPage },
    ],
    { initialEntries: [address] },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}
