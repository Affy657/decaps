import createClient from 'openapi-fetch'
import { eitherSignal } from './eitherSignal'
import { TooLongError } from './errors'
import { noteChange } from './freshness'
import type { components, paths } from './generated/schema'
import { send } from './send'

export type CatalogPhoto = components['schemas']['CatalogPhotoResponse']
export type Extra = components['schemas']['ExtraResponse']
export type ExtraFamily = components['schemas']['ExtraFamily']
export type OwnedExtra = components['schemas']['OwnedExtraResponse']
export type MemberExtra = components['schemas']['MemberExtraResponse']
export type FormatPhoto = components['schemas']['FormatPhotoResponse']
export type OwnPhoto = components['schemas']['OwnPhotoResponse']
export type OwnedBeer = components['schemas']['OwnedBeerResponse']
export type CollectionAnswer = components['schemas']['CollectionResponse']
export type ExperienceGains = components['schemas']['ExperienceGainsResponse']
export type FirstTimes = components['schemas']['FirstTimesResponse']
export type NewTraits = components['schemas']['NewTraitsResponse']
export type Progress = components['schemas']['ProgressResponse']
export type ScanRequest = components['schemas']['ScanBody']
export type OwnSession = components['schemas']['OwnSessionResponse']
export type Passkey = components['schemas']['PasskeyResponse']
export type PasskeyManager = components['schemas']['PasskeyManager']
export type NewPasskey = components['schemas']['NewPasskeyResponse']
export type PasskeyBody = components['schemas']['PasskeyBody']
export type PasskeySessionBody = components['schemas']['PasskeySessionBody']
export type DeviceSystem = components['schemas']['DeviceSystem']
export type Browser = components['schemas']['Browser']
export type Profile = components['schemas']['ProfileResponse']
export type ProfileChanges = components['schemas']['ProfileChangesBody']
export type NewProfile = components['schemas']['NewProfileBody']
export type BadgeColor = components['schemas']['BadgeColor']
export type Tier = components['schemas']['Tier']
export type TierStep = components['schemas']['TierStepResponse']
export type MemberLanguage = components['schemas']['MemberLanguage']
export type PublicBeer = components['schemas']['PublicBeerResponse']
export type BeerTotals = components['schemas']['BeerTotalsResponse']
export type PublicProfile = components['schemas']['PublicProfileResponse']
export type ReportSubject = components['schemas']['ReportSubject']
export type ReceivedNotification = components['schemas']['NotificationResponse']
export type MemberSummary = components['schemas']['MemberSummaryResponse']
export type MemberProfile = components['schemas']['MemberProfileResponse']
export type MemberBeer = components['schemas']['MemberBeerResponse']
export type Pile = components['schemas']['PileResponse']
export type Scores = components['schemas']['ScoresResponse']
export type WorldRanks = components['schemas']['WorldRanksResponse']
export type WorldPlace = components['schemas']['WorldPlaceResponse']
export type FriendBeer = components['schemas']['FriendBeerResponse']
export type CatalogBeer = components['schemas']['BeerResponse']
export type ShownBeer = components['schemas']['ShownBeerResponse']
export type WishedBeer = components['schemas']['WishedBeerResponse']
export type BeerInfo = components['schemas']['BeerInfoResponse']
export type BeerInfoChange = components['schemas']['BeerInfoBody']
export type BreweryEntry = components['schemas']['BreweryEntryResponse']
export type BreweryDescription = components['schemas']['BreweryBody']
export type Brewery = components['schemas']['BreweryPageResponse']
export type MappedBrewery = components['schemas']['MappedBreweryResponse']
export type Country = components['schemas']['Country']
export type Story = components['schemas']['StoryTexts']
export type Series = components['schemas']['SeriesResponse']
export type SeriesCategory = Series['category']
export type Recipient = components['schemas']['RecipientResponse']
export type SentWord = components['schemas']['SentWord']
export type Sending = components['schemas']['SendingBody']
export type SentBy = components['schemas']['SentByResponse']
export type SentBeers = components['schemas']['SentBeersResponse']
export type ReceivedBeer = components['schemas']['ReceivedBeerResponse']
export type TastedBeer = components['schemas']['TastedBeerResponse']
export type TasteProfile = components['schemas']['TasteProfileResponse']
export type FriendWithBeer = components['schemas']['FriendWithBeerResponse']
export type BeerSuggestion = components['schemas']['BeerSuggestionResponse']
export type ReviewedBeer = components['schemas']['ReviewedBeerResponse']
export type AdditionAnswer = components['schemas']['ScanResponse']
export type AdditionToCheck = components['schemas']['AdditionToCheckResponse']
export type ScannedBeer = components['schemas']['ScannedBeerResponse']
export type Reviews = components['schemas']['ReviewsResponse']
export type ExtraToCheck = components['schemas']['ExtraToCheckResponse']
export type ExtraLabel = components['schemas']['ExtraLabelBody']
export type ClaimToCheck = components['schemas']['ClaimToCheckResponse']
export type ChangeToCheck = components['schemas']['ChangeToCheckResponse']
export type ReportToCheck = components['schemas']['ReportToCheckResponse']
export type Feedback = components['schemas']['FeedbackBody']
export type FeedbackKind = components['schemas']['FeedbackKind']
export type FeedbackToCheck = components['schemas']['FeedbackToCheckResponse']
export type BeerField = components['schemas']['BeerField']
export type CatalogField = components['schemas']['CatalogField']
export type ReviewStatus = components['schemas']['ReviewStatus']
export type BeerCorrection = components['schemas']['BeerBody']
export type NewEntry = components['schemas']['NewBeerBody']
export type CatalogGaps = components['schemas']['CatalogGapsResponse']
export type BeerToComplete = components['schemas']['BeerToCompleteResponse']
export type BreweryToComplete = components['schemas']['BreweryToCompleteResponse']
export type CatalogEntry = components['schemas']['CatalogEntryResponse']
export type WholeEntry = components['schemas']['CatalogBeerResponse']
export type EntryCode = components['schemas']['CatalogCodeResponse']
export type MemberAddition = components['schemas']['MemberAdditionResponse']
export type OwnAddition = components['schemas']['OwnAdditionResponse']
export type MemberAdditions = components['schemas']['MemberAdditionsResponse']
export type Strike = components['schemas']['StrikeResponse']
export type OwnStrike = components['schemas']['OwnStrikeResponse']
export type StrikeBody = components['schemas']['StrikeBody']
export type SecondCheck = components['schemas']['SecondCheckResponse']
export type ProposedKey = components['schemas']['ProposedKeyResponse']
export type Usage = components['schemas']['UsageResponse']
export type WeekOfUse = components['schemas']['WeekOfUseResponse']
export type Assistant = components['schemas']['AssistantResponse']
export type AssistantAccess = components['schemas']['AssistantAccessResponse']
export type CatalogFact = components['schemas']['CatalogFactResponse']
export type CatalogRepair = components['schemas']['CatalogRepairResponse']
export type AssistantRequest = components['schemas']['AuthorizationBody']
export type SuspendedMember = components['schemas']['SuspendedMemberResponse']
export type StrikeReason = components['schemas']['StrikeReason']
export type Recap = components['schemas']['RecapResponse']
export type NotificationKind = components['schemas']['NotificationKind']
export type NotificationTrial = components['schemas']['NotificationTrialResponse']
export type NotificationTrialBody = components['schemas']['NotificationTrialBody']

const LONGEST_WAIT_MS = 20_000

export const fetchWithin =
  (longestWaitMs: number) =>
  async (request: Request): Promise<Response> => {
    const patience = AbortSignal.timeout(longestWaitMs)
    try {
      const response = await send(request, eitherSignal(request.signal, patience))
      await response.clone().arrayBuffer()
      return response
    } catch (error) {
      throw patience.aborted ? new TooLongError() : error
    }
  }

export const apiClient = createClient<paths>({
  baseUrl: new URL('/api', window.location.origin).href,
  fetch: fetchWithin(LONGEST_WAIT_MS),
})

apiClient.use({
  onResponse: ({ request, response }) => {
    if (request.method !== 'GET' && response.ok) noteChange()
  },
})
