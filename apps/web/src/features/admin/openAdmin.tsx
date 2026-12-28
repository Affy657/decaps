import { render } from '@testing-library/react'
import { createBrowserRouter, createMemoryRouter, RouterProvider } from 'react-router'
import { PATHS } from '@/shared/paths'
import { withApp } from '@/shared/test/withApp'
import { BreweriesPage } from './BreweriesPage'
import { BreweryEntryPage } from './BreweryEntryPage'
import { CatalogPage } from './CatalogPage'
import { ChangePage } from './ChangePage'
import { ClaimPage } from './ClaimPage'
import { EntryPage } from './EntryPage'
import { MemberAdditionsPage } from './MemberAdditionsPage'
import { MemberFeedbackPage } from './MemberFeedbackPage'
import { MergePage } from './MergePage'
import { ReportPage } from './ReportPage'
import { ReviewPage } from './ReviewPage'
import { ReviewsPage } from './ReviewsPage'

const PAGES = [
  { path: PATHS.reviews, Component: ReviewsPage },
  { path: `${PATHS.reviews}/:additionId`, Component: ReviewPage },
  { path: `${PATHS.claims}/:claimId`, Component: ClaimPage },
  { path: `${PATHS.changes}/:changeId`, Component: ChangePage },
  { path: PATHS.catalog, Component: CatalogPage },
  { path: `${PATHS.catalog}/:beerId`, Component: EntryPage },
  { path: `${PATHS.reports}/:reportId`, Component: ReportPage },
  { path: `${PATHS.receivedFeedback}/:feedbackId`, Component: MemberFeedbackPage },
  { path: PATHS.knownBreweries, Component: BreweriesPage },
  { path: `${PATHS.knownBreweries}/:breweryId`, Component: BreweryEntryPage },
  { path: PATHS.merge, Component: MergePage },
  { path: `${PATHS.memberAdditions}/:username`, Component: MemberAdditionsPage },
]

type Router = ReturnType<typeof createMemoryRouter>

const openWith = (router: Router) => ({
  router,
  ...render(withApp(<RouterProvider router={router} />)),
})

export const openAdmin = (address: string) =>
  openWith(createMemoryRouter(PAGES, { initialEntries: [address] }))

export function openAdminInBrowser(address: string) {
  window.history.replaceState(null, '', address)
  return openWith(createBrowserRouter(PAGES))
}
