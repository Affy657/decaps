import '@fontsource-variable/nunito'
import './styles/tokens.css'
import './styles/base.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'

const container = document.getElementById('root')
if (container === null) throw new Error('The #root element is missing.')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
