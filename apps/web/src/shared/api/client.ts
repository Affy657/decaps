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
export type MemberSummary = components['schemas']['MemberSummaryResponse']
export type MemberProfile = components['schemas']['MemberProfileResponse']
export type Pile = components['schemas']['PileResponse']
export type FriendBeer = components['schemas']['FriendBeerResponse']
export type BeerSuggestion = components['schemas']['BeerSuggestionResponse']
export type AdditionAnswer = components['schemas']['ScanResponse']
export type AdditionToCheck = components['schemas']['AdditionToCheckResponse']
export type ScannedBeer = components['schemas']['ScannedBeerResponse']
export type Reviews = components['schemas']['ReviewsResponse']
export type ClaimToCheck = components['schemas']['ClaimToCheckResponse']
export type ChangeToCheck = components['schemas']['ChangeToCheckResponse']
export type BeerField = components['schemas']['BeerField']
export type ReviewStatus = components['schemas']['ReviewStatus']
export type BeerCorrection = components['schemas']['BeerBody']
export type CatalogEntry = components['schemas']['CatalogEntryResponse']
export type MemberAddition = components['schemas']['MemberAdditionResponse']
export type MemberAdditions = components['schemas']['MemberAdditionsResponse']

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: (request) => globalThis.fetch(request),
})
