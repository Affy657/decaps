import createClient from 'openapi-fetch'
import type { components, paths } from './generated/schema'

export type OwnedBeer = components['schemas']['OwnedBeerResponse']
export type CollectionAnswer = components['schemas']['CollectionResponse']
export type Progress = components['schemas']['ProgressResponse']
export type ScanRequest = components['schemas']['ScanBody']
export type Profile = components['schemas']['ProfileResponse']
export type NewProfile = components['schemas']['NewProfileBody']
export type BadgeColor = components['schemas']['BadgeColor']
export type MemberLanguage = components['schemas']['MemberLanguage']
export type BeerSuggestion = components['schemas']['BeerSuggestionResponse']
export type AdditionAnswer = components['schemas']['ScanResponse']

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: (request) => globalThis.fetch(request),
})
