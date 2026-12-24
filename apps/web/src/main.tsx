import '@fontsource-variable/rubik'
import '@fontsource/titan-one'
import './styles/tokens.css'
import './styles/base.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { reloadOnUpdate } from './app/reloadOnUpdate'
import { watchInstallationOffer } from './features/account/installation'
import { startErrorTracking } from './shared/errors/startErrorTracking'
import { languageOf, readLanguageChoice } from './shared/i18n/languages'
import { loadTexts } from './shared/i18n/texts'
import { TextsProvider } from './shared/i18n/TextsProvider'

reloadOnUpdate(navigator, () => location.reload())

const reportError = startErrorTracking(
  import.meta.env.VITE_SENTRY_DSN,
  import.meta.env.VITE_APP_VERSION,
)

const container = document.getElementById('root')
if (container === null) throw new Error('The #root element is missing.')

watchInstallationOffer()

const language = languageOf(readLanguageChoice())
const texts = await loadTexts(language)
document.documentElement.lang = language

createRoot(container).render(
  <StrictMode>
    <TextsProvider texts={texts}>
      <App onError={(error) => void reportError(error)} />
    </TextsProvider>
  </StrictMode>,
)
