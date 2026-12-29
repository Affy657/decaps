import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type { Language } from '../i18n/languages'
import { withTexts } from './withTexts'

export function withClient(client: QueryClient) {
  return function Client({ children }: { readonly children: ReactNode }) {
    return <QueryClientProvider client={client}>{withTexts(children)}</QueryClientProvider>
  }
}

export function withApp(children: ReactNode, language?: Language) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{withTexts(children, language)}</QueryClientProvider>
}
