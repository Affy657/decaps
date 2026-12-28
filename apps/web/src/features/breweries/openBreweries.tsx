import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beerInfoPath, breweryPath, PATHS } from '@/shared/paths'
import { withApp } from '@/shared/test/withApp'
import { BeerInfoPage } from './BeerInfoPage'
import { BreweryPage } from './BreweryPage'

export function openBreweries(address: string) {
  const router = createMemoryRouter(
    [
      { path: PATHS.collection, element: 'My collection' },
      { path: `${PATHS.collection}/:beerId`, element: 'A beer' },
      { path: beerInfoPath(':beerId'), Component: BeerInfoPage },
      { path: breweryPath(':breweryId'), Component: BreweryPage },
    ],
    { initialEntries: [address] },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}
