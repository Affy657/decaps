import createClient from 'openapi-fetch'
import type { components, paths } from './generated/schema'

export type BeerResponse = components['schemas']['BeerResponse']

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: (request) => globalThis.fetch(request),
})
