import createClient from 'openapi-fetch'
import { TooLongError } from './errors'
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

const LONGEST_WAIT_MS = 20_000

async function fetchInTime(request: Request): Promise<Response> {
  const patience = AbortSignal.timeout(LONGEST_WAIT_MS)
  try {
    const signal = AbortSignal.any([request.signal, patience])
    const response = await globalThis.fetch(request, { signal })
    await response.clone().arrayBuffer()
    return response
  } catch (error) {
    throw patience.aborted ? new TooLongError() : error
  }
}

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: fetchInTime,
})
