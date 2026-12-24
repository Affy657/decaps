import createClient from 'openapi-fetch'
import type { components, paths } from './generated/schema'

export type ScannedBeer = components['schemas']['ScannedBeerResponse']
export type Profile = components['schemas']['ProfileResponse']
export type NewProfile = components['schemas']['NewProfileBody']
export type BadgeColor = components['schemas']['BadgeColor']
export type MemberLanguage = components['schemas']['MemberLanguage']
export type MemberSummary = components['schemas']['MemberSummaryResponse']
export type MemberProfile = components['schemas']['MemberProfileResponse']
export type Pile = components['schemas']['PileResponse']
export type FriendBeer = components['schemas']['FriendBeerResponse']

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: (request) => globalThis.fetch(request),
})
