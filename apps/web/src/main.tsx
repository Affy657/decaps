import '@fontsource-variable/rubik'
import '@fontsource/titan-one'
import './styles/tokens.css'
import './styles/base.css'
import './styles/moves.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { App } from './app/App'
import { keepCountOnIcon } from './app/appIcon'
import { lookForUpdates } from './app/lookForUpdates'
import { visitFromNotifications } from './app/notifications'
import { onPageChange } from './app/pageChanges'
import { BrokenPage } from './app/pages/BrokenPage'
import { reloadOnUpdate } from './app/reloadOnUpdate'
import { isRestingPage } from './app/restingPage'
import { routes } from './app/routes'
import { moveScreens, playMove } from './app/screenMoves'
import { hasUnsavedWork } from './app/unsavedWork'
import { watchInstallationOffer } from './features/account/installation'
import { keepAnswers } from './shared/api/keptAnswers'
import { createQueryClient } from './shared/api/queryClient'
import { eraseOldDrinks } from './shared/drinkLog'
import { startErrorTracking } from './shared/errors/startErrorTracking'
import { prepareSounds } from './shared/feedback/sounds'
import { languageOf, readLanguageChoice } from './shared/i18n/languages'
import { OUTAGE_TEXTS } from './shared/i18n/outage'
import { loadTexts } from './shared/i18n/texts'
import { TextsProvider } from './shared/i18n/TextsProvider'
import { currentSimulation } from './shared/simulation/simulation'
import { followTextSize } from './shared/textSize'

const queryClient = createQueryClient()
void keepAnswers(queryClient, import.meta.env.VITE_APP_VERSION)
keepCountOnIcon(queryClient.getQueryCache(), navigator, navigator.serviceWorker)
const router = createBrowserRouter(routes)

reloadOnUpdate(navigator.serviceWorker, document, {
  onPageChange: (listener) => onPageChange(router, listener),
  isBusy: () => currentSimulation() !== null || hasUnsavedWork(queryClient),
  isResting: () => isRestingPage(window),
  reload: () => location.reload(),
})
lookForUpdates(document, navigator.serviceWorker)
visitFromNotifications(navigator.serviceWorker, {
  shownPath: () => location.pathname,
  visit: (path) => void router.navigate(path),
  readAgain: () => void queryClient.invalidateQueries(),
})

const reportError = startErrorTracking(
  import.meta.env.VITE_SENTRY_DSN,
  import.meta.env.VITE_APP_VERSION,
)

const container = document.getElementById('root')
if (container === null) throw new Error('The #root element is missing.')

followTextSize(document)
watchInstallationOffer()
prepareSounds(document)
eraseOldDrinks()

const language = languageOf(readLanguageChoice())
document.documentElement.lang = language

const root = createRoot(container)
try {
  const texts = await loadTexts(language)
  root.render(
    <StrictMode>
      <TextsProvider texts={texts}>
        <App
          queryClient={queryClient}
          router={moveScreens(router, playMove)}
          onError={(error) => void reportError(error)}
        />
      </TextsProvider>
    </StrictMode>,
  )
} catch (error) {
  void reportError(error)
  root.render(<BrokenPage texts={OUTAGE_TEXTS[language]} />)
}
