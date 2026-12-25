import '@fontsource-variable/rubik'
import '@fontsource/titan-one'
import './styles/tokens.css'
import './styles/base.css'
import './styles/moves.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { App } from './app/App'
import { lookForUpdates } from './app/lookForUpdates'
import { onPageChange } from './app/pageChanges'
import { reloadOnUpdate } from './app/reloadOnUpdate'
import { routes } from './app/routes'
import { moveScreens, playMove } from './app/screenMoves'
import { hasUnsavedWork } from './app/unsavedWork'
import { watchInstallationOffer } from './features/account/installation'
import { createQueryClient } from './shared/api/queryClient'
import { startErrorTracking } from './shared/errors/startErrorTracking'
import { prepareSounds } from './shared/feedback/sounds'
import { languageOf, readLanguageChoice } from './shared/i18n/languages'
import { loadTexts } from './shared/i18n/texts'
import { TextsProvider } from './shared/i18n/TextsProvider'
import { colorBrowserBars, shownThemeChoice } from './shared/theme'

const queryClient = createQueryClient()
const router = createBrowserRouter(routes)

reloadOnUpdate(navigator, {
  onPageChange: (listener) => onPageChange(router, listener),
  isBusy: () => hasUnsavedWork(queryClient),
  reload: () => location.reload(),
})
lookForUpdates(document, navigator.serviceWorker)

const reportError = startErrorTracking(
  import.meta.env.VITE_SENTRY_DSN,
  import.meta.env.VITE_APP_VERSION,
)

const container = document.getElementById('root')
if (container === null) throw new Error('The #root element is missing.')

watchInstallationOffer()
prepareSounds(document)
colorBrowserBars(shownThemeChoice())

const language = languageOf(readLanguageChoice())
const texts = await loadTexts(language)
document.documentElement.lang = language

createRoot(container).render(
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
