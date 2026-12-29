import { render } from '@testing-library/react'
import { createBrowserRouter, createMemoryRouter, RouterProvider } from 'react-router'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import { withApp } from '@/shared/test/withApp'
import { AssistantPage } from './AssistantPage'
import { BreweriesPage } from './BreweriesPage'
import { BreweryEntryPage } from './BreweryEntryPage'
import { CatalogPage } from './CatalogPage'
import { ChangePage } from './ChangePage'
import { ClaimPage } from './ClaimPage'
import { ConnectAssistantPage } from './ConnectAssistantPage'
import { EntryPage } from './EntryPage'
import { ExtraReviewPage } from './ExtraReviewPage'
import { MemberAdditionsPage } from './MemberAdditionsPage'
import { MemberFeedbackPage } from './MemberFeedbackPage'
import { MergePage } from './MergePage'
import { MoveCodePage } from './MoveCodePage'
import { NewEntryPage } from './NewEntryPage'
import { QueuePage } from './QueuePage'
import { ReportPage } from './ReportPage'
import { ReviewPage } from './ReviewPage'
import { ReviewsPage } from './ReviewsPage'
import { SecondCheckPage } from './SecondCheckPage'
import { UsagePage } from './UsagePage'

const loader = loadPageTexts

const PAGES = [
  { path: PATHS.reviews, loader, Component: ReviewsPage },
  { path: `${PATHS.reviews}/:additionId`, loader, Component: ReviewPage },
  { path: `${PATHS.queues}/:queue`, loader, Component: QueuePage },
  { path: `${PATHS.extraReviews}/:extraAdditionId`, loader, Component: ExtraReviewPage },
  { path: `${PATHS.claims}/:claimId`, loader, Component: ClaimPage },
  { path: `${PATHS.changes}/:changeId`, loader, Component: ChangePage },
  { path: PATHS.catalog, loader, Component: CatalogPage },
  { path: `${PATHS.catalog}/new`, loader, Component: NewEntryPage },
  { path: `${PATHS.knownCodes}/:gtin`, loader, Component: MoveCodePage },
  { path: `${PATHS.catalog}/:beerId`, loader, Component: EntryPage },
  { path: `${PATHS.reports}/:reportId`, loader, Component: ReportPage },
  { path: `${PATHS.receivedFeedback}/:feedbackId`, loader, Component: MemberFeedbackPage },
  { path: PATHS.knownBreweries, loader, Component: BreweriesPage },
  { path: `${PATHS.knownBreweries}/:breweryId`, loader, Component: BreweryEntryPage },
  { path: PATHS.merge, loader, Component: MergePage },
  { path: PATHS.assistant, loader, Component: AssistantPage },
  { path: PATHS.connectAssistant, loader, Component: ConnectAssistantPage },
  { path: PATHS.usage, loader, Component: UsagePage },
  { path: PATHS.secondCheck, loader, Component: SecondCheckPage },
  { path: `${PATHS.memberAdditions}/:username`, loader, Component: MemberAdditionsPage },
]

type Router = ReturnType<typeof createMemoryRouter>

function openWith(createRouter: () => Router) {
  keepLanguageChoice('fr')
  const router = createRouter()
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

export const openAdmin = (address: string) =>
  openWith(() => createMemoryRouter(PAGES, { initialEntries: [address] }))

export function openAdminInBrowser(address: string) {
  window.history.replaceState(null, '', address)
  return openWith(() => createBrowserRouter(PAGES))
}
