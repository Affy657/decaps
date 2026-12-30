import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { breweryPath, PATHS } from '@/shared/paths'
import { withApp } from '@/shared/test/withApp'
import { BreweriesPage } from './BreweriesPage'
import { BreweryPage } from './BreweryPage'

export function openBreweries(address: string) {
  keepLanguageChoice('fr')
  const router = createMemoryRouter(
    [
      { path: PATHS.collection, element: 'My collection' },
      { path: `${PATHS.collection}/:beerId`, element: 'A beer' },
      { path: PATHS.series, element: 'The series' },
      { path: PATHS.map, element: 'The map' },
      { path: PATHS.breweries, loader: loadPageTexts, Component: BreweriesPage },
      { path: breweryPath(':breweryId'), loader: loadPageTexts, Component: BreweryPage },
    ],
    { initialEntries: [address] },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}
