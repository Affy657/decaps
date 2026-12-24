import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type { Language } from '../i18n/languages'
import { withTexts } from './withTexts'

export function withApp(children: ReactNode, language?: Language) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      {withTexts(children, language)}
    </QueryClientProvider>
  )
}
