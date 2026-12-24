import '@fontsource-variable/rubik'
import '@fontsource/titan-one'
import './styles/tokens.css'
import './styles/base.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { pickLanguage } from './shared/i18n/languages'
import { loadTexts } from './shared/i18n/texts'
import { TextsProvider } from './shared/i18n/TextsProvider'

const container = document.getElementById('root')
if (container === null) throw new Error('The #root element is missing.')

const language = pickLanguage(navigator.languages)
const texts = await loadTexts(language)
document.documentElement.lang = language

createRoot(container).render(
  <StrictMode>
    <TextsProvider texts={texts}>
      <App />
    </TextsProvider>
  </StrictMode>,
)
