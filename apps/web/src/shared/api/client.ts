import createClient from 'openapi-fetch'
import type { components, paths } from './generated/schema'

export type ScannedBeer = components['schemas']['ScannedBeerResponse']

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Unexpected response ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: (request) => globalThis.fetch(request),
})
