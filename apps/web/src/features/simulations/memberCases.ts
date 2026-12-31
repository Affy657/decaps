import type { QueryKey } from '@tanstack/react-query'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { toCollectedExtra } from '@/features/extras/collectedExtra'
import { EXTRAS_KEY } from '@/features/extras/useExtras'
import { RECORD_NAME } from '@/features/game/record'
import type { OwnedBeer, Recap, Tier, TierStep } from '@/shared/api/client'
import { writtenCopy } from '@/shared/api/copies'
import {
  beerChangePath,
  beerPath,
  memberCollectionPath,
  memberExtrasPath,
  memberPath,
  memberSeriesPath,
  PATHS,
  seriesPath,
} from '@/shared/paths'
import { beerKey } from '@/features/collection/useBeer'
import { WISHES_KEY } from '@/features/collection/useWishes'
import { MAPPED_BREWERIES_KEY } from '@/features/breweries/useMappedBreweries'
import { RECEIVED_NOTIFICATIONS_KEY } from '@/features/notifications/useReceivedNotifications'
import { SERIES_KEY } from '@/features/series/useSeries'
import {
  FEED_KEY,
  LEADERBOARD_KEY,
  memberCollectionKey,
  profileKey,
  worldKey,
} from '@/shared/api/friendKeys'
import type { SimulatedAnswers } from '@/shared/simulation/simulatedAnswers'
import { answering, BROKEN, DONE, onceSent, refusing, SILENT } from '@/shared/simulation/simulation'
import { writtenNumbers } from '@/shared/shownNumbers'
import { STRIKES_KNOWN } from '@/shared/strikesKnown'
import {
  BEER_TO_FIND,
  CATALOG_BEER,
  catalogBeerOf,
  COLLECTION,
  EMPTY_COLLECTION,
  EVERY_FORMAT_FOUND,
  FACTICE,
  FORMATS_TO_FIND,
  FULL_SERIES,
  HUGE_COLLECTION,
  INES,
  LONG_USERNAME,
  MANY_SERIES,
  MANY_WISHES,
  NEARLY_EMPTY,
  NEVER_PHOTOGRAPHED,
  PHOTOGRAPHED_IN_ONE_FORMAT,
  SERIES,
  SERIES_OF_MYSTERIES,
  SERIES_TO_FILL,
  UNCHECKED_BEER,
  WISHES,
} from './sampleBeers'
import { CROWD_OF_BREWERIES, MAPPED_BREWERIES } from './sampleBreweries'
import { EXTRAS, HUGE_EXTRAS, seenByOthers } from './sampleExtras'
import {
  CROWD_FOLLOWED,
  CROWD_OF_FRIENDS,
  CROWD_OF_RECIPIENTS,
  CROWD_OF_SENDERS,
  CROWD_WITH_BEER,
  FEED,
  GREAT_COLLECTOR,
  LUCAS,
  LUCAS_BEERS,
  myPile,
  NEW_MEMBER,
  PODIUM_FRIENDS,
  RECEIVED,
  TASTED,
  UNCHECKED_BEERS,
  UNCHECKED_FEED,
} from './sampleFriends'
import { collectionUntilPhoto, collectionWith } from './sampleCollections'
import {
  EVERY_NOTIFICATION,
  MANY_NOTIFICATIONS,
  UNCHECKED_NOTIFICATIONS,
} from './sampleNotifications'
import {
  APPROVED_RECAP,
  FRIENDS_RECAP,
  LEVEL_RECAP,
  LONG_ABSENCE_RECAP,
  LONGEST_RECAP,
} from './sampleRecap'
import { placesBy, STRANGERS, worldOf, worldWithMe } from './sampleWorld'
import { PHOTO } from './sampleReviews'
import { caseAt } from './simulatedCase'
import { daysFromNow } from './daysFromNow'

const FORBIDDEN = 403
const NOT_FOUND = 404
const TOO_MANY = 429
const FEW_BEERS = LUCAS_BEERS.slice(0, 2)

const LAST_NIGHT = new Date().setHours(-3, 20)
const COPIED_COLLECTION = { ...COLLECTION, beers: COLLECTION.beers.map(toCollectedBeer) }

const fromLastNight = (key: QueryKey, data: unknown) => ({ key, data, readAt: LAST_NIGHT })

const BEER_COUNT = COLLECTION.beers.length

const missingFacts = (answers: SimulatedAnswers) =>
  caseAt(
    beerPath(NEARLY_EMPTY.id),
    {
      'GET /me/collection': collectionUntilPhoto(NEARLY_EMPTY),
      'GET /beers/{beer}': answering(catalogBeerOf(NEARLY_EMPTY)),
      ...answers,
    },
    { kept: { [STRIKES_KNOWN]: null } },
  )

const beerInFormats = (beer: OwnedBeer) =>
  caseAt(beerPath(beer.id), {
    'GET /me/collection': answering(collectionWith(beer)),
    'GET /beers/{beer}': answering(catalogBeerOf(beer)),
  })

export const collectionCases = {
  empty: caseAt(PATHS.collection, { 'GET /me/collection': answering(EMPTY_COLLECTION) }),
  huge: caseAt(PATHS.collection, { 'GET /me/collection': answering(HUGE_COLLECTION) }),
  risingBeers: caseAt(PATHS.collection, {}, { kept: writtenNumbers({ beers: BEER_COUNT - 1 }) }),
  loading: caseAt(PATHS.collection, { 'GET /me/collection': SILENT }),
  failure: caseAt(PATHS.collection, { 'GET /me/collection': BROKEN }),
  fromMemory: caseAt(
    PATHS.collection,
    {},
    { isOffline: true, kept: writtenCopy('collection', COPIED_COLLECTION, LAST_NIGHT) },
  ),
  overflowing: caseAt(PATHS.collection, {}, { isOverflowing: true }),
  cheers: caseAt(beerPath(FACTICE.id), {
    'GET /beers/{beer}': answering({
      ...CATALOG_BEER,
      id: FACTICE.id,
      name: FACTICE.name,
      cheers: ['Lucas', 'Inès', LONG_USERNAME],
    }),
  }),
  popular: caseAt(beerPath(FACTICE.id), {
    'GET /beers/{beer}': answering({
      ...CATALOG_BEER,
      id: FACTICE.id,
      name: FACTICE.name,
      friends: CROWD_WITH_BEER,
      cheers: CROWD_WITH_BEER.map(({ username }) => username),
    }),
    'GET /me/collection/{beer}/recipients': answering(CROWD_OF_RECIPIENTS),
  }),
  completedByMembers: caseAt(beerPath(FACTICE.id), {
    'GET /beers/{beer}': answering({
      ...CATALOG_BEER,
      id: FACTICE.id,
      name: FACTICE.name,
      completedBy: ['Lucas', LONG_USERNAME, 'Inès', 'Tom'],
    }),
  }),
  sentByMany: caseAt(beerPath(CATALOG_BEER.id), {
    'GET /beers/{beer}': answering({ ...CATALOG_BEER, sentBy: CROWD_OF_SENDERS }),
  }),
  unowned: caseAt(beerPath(CATALOG_BEER.id), {
    'GET /beers/{beer}': answering({ ...CATALOG_BEER, sentBy: [INES] }),
  }),
  ownedFromMemory: caseAt(
    beerPath(FACTICE.id),
    {},
    {
      isOffline: true,
      kept: writtenCopy('collection', COPIED_COLLECTION, LAST_NIGHT),
      remembered: [
        fromLastNight(beerKey(FACTICE.id), {
          ...CATALOG_BEER,
          id: FACTICE.id,
          name: FACTICE.name,
          cheers: ['Lucas', 'Inès'],
        }),
      ],
    },
  ),
  unownedFromMemory: caseAt(
    beerPath(CATALOG_BEER.id),
    {},
    {
      isOffline: true,
      kept: writtenCopy('collection', COPIED_COLLECTION, LAST_NIGHT),
      remembered: [fromLastNight(beerKey(CATALOG_BEER.id), CATALOG_BEER)],
    },
  ),
  unchecked: caseAt(beerPath(UNCHECKED_BEER.id), {
    'GET /beers/{beer}': answering(UNCHECKED_BEER),
  }),
  toFind: caseAt(beerPath(BEER_TO_FIND.id), {
    'GET /beers/{beer}': answering(BEER_TO_FIND),
  }),
  wished: caseAt(beerPath(CATALOG_BEER.id), {
    'GET /beers/{beer}': answering({ ...CATALOG_BEER, isWished: true }),
  }),
  wishes: caseAt(PATHS.wishes),
  noWish: caseAt(PATHS.wishes, { 'GET /me/wishes': answering([]) }),
  manyWishes: caseAt(PATHS.wishes, { 'GET /me/wishes': answering(MANY_WISHES) }),
  wishesFromMemory: caseAt(
    PATHS.wishes,
    {},
    { isOffline: true, remembered: [fromLastNight(WISHES_KEY, WISHES)] },
  ),
  wishesFailure: caseAt(PATHS.wishes, { 'GET /me/wishes': BROKEN }),
  series: caseAt(PATHS.series),
  noSeries: caseAt(PATHS.series, { 'GET /series': answering([]) }),
  manySeries: caseAt(PATHS.series, { 'GET /series': answering(MANY_SERIES) }),
  seriesOfCategory: caseAt(`${PATHS.series}?category=region`, {
    'GET /series': answering(MANY_SERIES),
  }),
  formatsToComplete: caseAt(`${PATHS.series}?category=formats`, {
    'GET /series': answering(MANY_SERIES),
    'GET /me/collection': answering(collectionWith(FORMATS_TO_FIND)),
  }),
  manyFormatsToComplete: caseAt(`${PATHS.series}?category=formats`, {
    'GET /series': answering(MANY_SERIES),
    'GET /me/collection': answering(HUGE_COLLECTION),
  }),
  noSuchSeries: caseAt(`${PATHS.series}?category=theme&search=licorne`, {
    'GET /series': answering(MANY_SERIES),
  }),
  seriesFromMemory: caseAt(
    PATHS.series,
    {},
    {
      isOffline: true,
      kept: writtenCopy('collection', COPIED_COLLECTION, LAST_NIGHT),
      remembered: [fromLastNight(SERIES_KEY, SERIES)],
    },
  ),
  seriesFailure: caseAt(PATHS.series, { 'GET /series': BROKEN }),
  seriesToFill: caseAt(seriesPath(SERIES_TO_FILL.id)),
  seriesNotStarted: caseAt(seriesPath(SERIES_TO_FILL.id), {
    'GET /me/collection': answering(EMPTY_COLLECTION),
  }),
  seriesOfMysteries: caseAt(seriesPath(SERIES_OF_MYSTERIES.id), {
    'GET /series': answering([SERIES_OF_MYSTERIES]),
  }),
  seriesFull: caseAt(seriesPath(FULL_SERIES.id)),
  seriesRemoved: caseAt(seriesPath('gone')),
  formatsToFind: beerInFormats(FORMATS_TO_FIND),
  everyFormatFound: beerInFormats(EVERY_FORMAT_FOUND),
  breweries: caseAt(PATHS.breweries),
  noBreweryFound: caseAt(PATHS.breweries, { 'GET /me/collection': answering(EMPTY_COLLECTION) }),
  noSuchBrewery: caseAt(`${PATHS.breweries}?search=zythum`),
  noBrewery: caseAt(PATHS.breweries, { 'GET /breweries': answering([]) }),
  manyBreweries: caseAt(PATHS.breweries, {
    'GET /breweries': answering(CROWD_OF_BREWERIES),
    'GET /me/collection': answering(HUGE_COLLECTION),
  }),
  breweriesFromMemory: caseAt(
    PATHS.breweries,
    {},
    {
      isOffline: true,
      kept: writtenCopy('collection', COPIED_COLLECTION, LAST_NIGHT),
      remembered: [fromLastNight(MAPPED_BREWERIES_KEY, MAPPED_BREWERIES)],
    },
  ),
  breweriesFailure: caseAt(PATHS.breweries, { 'GET /breweries': BROKEN }),
  map: caseAt(PATHS.map),
  mapToFind: caseAt(PATHS.map, { 'GET /me/collection': answering(EMPTY_COLLECTION) }),
  emptyMap: caseAt(PATHS.map, { 'GET /breweries': answering([]) }),
  crowdedMap: caseAt(PATHS.map, {
    'GET /breweries': answering(CROWD_OF_BREWERIES),
    'GET /me/collection': answering(HUGE_COLLECTION),
  }),
  mapFromMemory: caseAt(
    PATHS.map,
    {},
    {
      isOffline: true,
      kept: writtenCopy('collection', COPIED_COLLECTION, LAST_NIGHT),
      remembered: [fromLastNight(MAPPED_BREWERIES_KEY, MAPPED_BREWERIES)],
    },
  ),
  mapFailure: caseAt(PATHS.map, { 'GET /breweries': BROKEN }),
  photoMissing: caseAt(beerPath(NEVER_PHOTOGRAPHED.id), {
    'GET /me/collection': collectionUntilPhoto(NEVER_PHOTOGRAPHED),
    'GET /beers/{beer}': answering(catalogBeerOf(NEVER_PHOTOGRAPHED)),
  }),
  formatPhotoMissing: caseAt(beerPath(PHOTOGRAPHED_IN_ONE_FORMAT.id), {
    'GET /me/collection': collectionUntilPhoto({
      ...PHOTOGRAPHED_IN_ONE_FORMAT,
      ownPhotos: [{ format: 'can50', address: PHOTO }],
    }),
    'GET /beers/{beer}': answering(catalogBeerOf(PHOTOGRAPHED_IN_ONE_FORMAT)),
  }),
  photoToRetake: caseAt(beerPath(NEVER_PHOTOGRAPHED.id), {
    'GET /me/collection': collectionUntilPhoto({
      ...NEVER_PHOTOGRAPHED,
      ownPhotos: [{ format: 'bottle33', address: PHOTO }],
    }),
    'GET /beers/{beer}': answering(catalogBeerOf(NEVER_PHOTOGRAPHED)),
  }),
  factsMissing: missingFacts({}),
  factNotSent: missingFacts({ 'POST /beers/{beer}/change-requests': [BROKEN, DONE] }),
  suggestChange: caseAt(beerChangePath(FACTICE.id)),
  betterPhotoRefused: caseAt(beerChangePath(FACTICE.id), {
    'PUT /me/collection/{beer}/formats/{format}/photo': refusing(TOO_MANY, 'tooManyAdditions'),
  }),
  tooManyCorrections: caseAt(beerChangePath(FACTICE.id), {
    'POST /beers/{beer}/change-requests': refusing(TOO_MANY, 'tooManyCorrections'),
  }),
  correctionsBlocked: caseAt(beerChangePath(FACTICE.id), {
    'POST /beers/{beer}/change-requests': refusing(FORBIDDEN, 'additionsBlocked'),
  }),
  beerRemoved: caseAt(beerPath(CATALOG_BEER.id), {
    'GET /beers/{beer}': refusing(NOT_FOUND, 'unknownBeer'),
  }),
}

export const activityCases = {
  empty: caseAt(PATHS.activity, { 'GET /me/feed': answering([]) }),
  loading: caseAt(PATHS.activity, { 'GET /me/feed': SILENT }),
  beersReceived: caseAt(PATHS.activity, { 'GET /me/sent-beers': answering(RECEIVED) }),
  beerTasted: caseAt(PATHS.activity, { 'GET /me/sent-beers': answering(TASTED) }),
  cheers: caseAt(PATHS.activity),
  fromMemory: caseAt(
    PATHS.activity,
    {},
    { isOffline: true, remembered: [fromLastNight(FEED_KEY, FEED.slice(1))] },
  ),
  unchecked: caseAt(PATHS.activity, { 'GET /me/feed': answering(UNCHECKED_FEED) }),
}

const countingNew = (count: number): SimulatedAnswers => ({
  'GET /me/notifications/new': [answering({ count }), answering({ count: 0 })],
})

const celebrating = (recap: Recap) =>
  caseAt(PATHS.collection, {
    'GET /me/notifications/new': onceSent(
      'PUT /me/notifications/seen',
      answering({ count: recap.notifications.length }),
      answering({ count: 0 }),
    ),
    'GET /me/recap': answering(recap),
  })

export const recapCases = {
  approvals: celebrating(APPROVED_RECAP),
  levelGained: celebrating(LEVEL_RECAP),
  longAbsence: celebrating(LONG_ABSENCE_RECAP),
  friendsOnly: celebrating(FRIENDS_RECAP),
  longestNames: celebrating(LONGEST_RECAP),
}

export const notificationCases = {
  someNew: caseAt(PATHS.activity, {
    ...countingNew(3),
    'GET /me/notifications': answering(EVERY_NOTIFICATION),
  }),
  manyNew: caseAt(PATHS.activity, {
    ...countingNew(MANY_NOTIFICATIONS.length),
    'GET /me/notifications': answering(MANY_NOTIFICATIONS),
  }),
  everyKind: caseAt(PATHS.notifications),
  hundred: caseAt(PATHS.notifications, { 'GET /me/notifications': answering(MANY_NOTIFICATIONS) }),
  unchecked: caseAt(PATHS.notifications, {
    'GET /me/notifications': answering(UNCHECKED_NOTIFICATIONS),
  }),
  empty: caseAt(PATHS.notifications, { 'GET /me/notifications': answering([]) }),
  loading: caseAt(PATHS.notifications, { 'GET /me/notifications': SILENT }),
  failure: caseAt(PATHS.notifications, { 'GET /me/notifications': BROKEN }),
  fromMemory: caseAt(
    PATHS.notifications,
    {},
    {
      isOffline: true,
      remembered: [fromLastNight(RECEIVED_NOTIFICATIONS_KEY, EVERY_NOTIFICATION.slice(3))],
    },
  ),
}

export const friendsCases = {
  alone: caseAt(PATHS.friends, ({ username }) => ({
    'GET /me/leaderboard': answering([myPile(username)]),
    'GET /me/followers': answering([]),
  })),
  podium: caseAt(PATHS.friends, ({ username }) => ({
    'GET /me/leaderboard': answering([...PODIUM_FRIENDS, myPile(username)]),
  })),
  byStatistic: caseAt(`${PATHS.friends}?by=formats`, ({ username }) => ({
    'GET /me/leaderboard': answering([...PODIUM_FRIENDS, myPile(username)]),
  })),
  risingRank: caseAt(
    PATHS.friends,
    ({ username }) => ({
      'GET /me/leaderboard': answering([...PODIUM_FRIENDS, myPile(username)]),
    }),
    { kept: writtenNumbers({ 'friendsRank-beers': 12, 'friendsScore-beers': 1 }) },
  ),
  firstInTheWorld: caseAt(PATHS.worldLeaderboard, ({ username }) =>
    worldOf(worldWithMe(username, 1)),
  ),
  outOfTheWorld: caseAt(PATHS.worldLeaderboard, worldOf(STRANGERS)),
  emptyWorld: caseAt(PATHS.worldLeaderboard, worldOf([])),
  worldFailure: caseAt(PATHS.worldLeaderboard, { 'GET /me/leaderboard/world': BROKEN }),
  crowd: caseAt(PATHS.friends, ({ username }) => ({
    'GET /me/leaderboard': answering([...CROWD_OF_FRIENDS, myPile(username)]),
    'GET /me/following': answering(CROWD_FOLLOWED),
    'GET /me/followers': answering(CROWD_FOLLOWED),
  })),
  fromMemory: caseAt(
    PATHS.friends,
    {},
    {
      isOffline: true,
      remembered: [
        fromLastNight(LEADERBOARD_KEY, PODIUM_FRIENDS),
        fromLastNight(worldKey('beers'), placesBy(STRANGERS, 'beers')),
      ],
    },
  ),
  collectionFromMemory: caseAt(
    memberCollectionPath(LUCAS.username),
    {},
    {
      isOffline: true,
      remembered: [
        fromLastNight(profileKey(LUCAS.username), LUCAS),
        fromLastNight(memberCollectionKey(LUCAS.username), LUCAS_BEERS),
      ],
    },
  ),
  memberMissing: caseAt(memberPath(LUCAS.username), {
    'GET /members/{username}': refusing(NOT_FOUND, 'unknownMember'),
  }),
  newMember: caseAt(memberPath(NEW_MEMBER.username), {
    'GET /members/{username}': answering(NEW_MEMBER),
  }),
  uncheckedBeers: caseAt(memberCollectionPath(LUCAS.username), {
    'GET /members/{username}/collection': answering(UNCHECKED_BEERS),
  }),
  memberManySeries: caseAt(memberSeriesPath(LUCAS.username), {
    'GET /series': answering(MANY_SERIES),
  }),
  memberNoSeries: caseAt(memberSeriesPath(LUCAS.username), {
    'GET /members/{username}/collection': answering([]),
  }),
  memberManyExtras: caseAt(memberExtrasPath(LUCAS.username), {
    'GET /members/{username}/extras': answering(seenByOthers(HUGE_EXTRAS)),
  }),
  memberNoExtra: caseAt(memberExtrasPath(LUCAS.username), {
    'GET /members/{username}/extras': answering([]),
  }),
  stuckBlocking: caseAt(memberPath(LUCAS.username), {
    'PUT /me/blocked-members/{username}': BROKEN,
  }),
  greatCollector: caseAt(memberPath(GREAT_COLLECTOR.username), {
    'GET /members/{username}': answering(GREAT_COLLECTOR),
  }),
  nothingInCommon: caseAt(memberPath(LUCAS.username), {
    'GET /members/{username}': answering({ ...LUCAS, commonBeerCount: 0 }),
  }),
  fewCommonRatings: caseAt(memberPath(LUCAS.username), {
    'GET /members/{username}': answering({ ...LUCAS, commonBeerCount: FEW_BEERS.length }),
    'GET /members/{username}/collection': answering(FEW_BEERS),
  }),
  commonBeersFailure: caseAt(memberPath(LUCAS.username), {
    'GET /members/{username}/collection': BROKEN,
  }),
}

const stepSeenFrom =
  (level: number) =>
  (step: TierStep): TierStep => ({
    ...step,
    remainingExperience: Math.max(0, step.level - level) * 100,
  })

const withTier = (tier: Tier | null, level: number) =>
  caseAt(PATHS.profile, {
    'GET /me/collection': answering({
      ...COLLECTION,
      progress: { ...COLLECTION.progress, tier, level },
      tiers: COLLECTION.tiers.map(stepSeenFrom(level)),
    }),
  })

const tierCases = {
  copper: withTier('copper', 3),
  silver: withTier('silver', 6),
  gold: withTier('gold', 10),
  ruby: withTier('ruby', 15),
  emerald: withTier('emerald', 20),
  brewer: withTier('brewer', 30),
} satisfies Record<Tier, unknown>

export const profileCases = {
  empty: caseAt(PATHS.profile, {
    'GET /me/collection': answering(EMPTY_COLLECTION),
    'GET /me/extras': answering([]),
  }),
  risingFigures: caseAt(
    PATHS.profile,
    {},
    {
      kept: writtenNumbers({
        profileBeers: 1,
        profileFormats: 1,
        profileSeries: 0,
        profileExtras: 1,
        level: COLLECTION.progress.level - 1,
        experience: COLLECTION.progress.experience - 70,
      }),
    },
  ),
  noTier: withTier(null, 2),
  ...tierCases,
  extras: caseAt(PATHS.extras, {
    'PUT /me/extras/{extra}': answering(EXTRAS),
    'DELETE /me/extras/{extra}': DONE,
  }),
  manyExtras: caseAt(PATHS.extras, { 'GET /me/extras': answering(HUGE_EXTRAS) }),
  shelves: caseAt(PATHS.profile),
  extrasFromMemory: caseAt(
    PATHS.extras,
    {},
    { isOffline: true, remembered: [fromLastNight(EXTRAS_KEY, EXTRAS.map(toCollectedExtra))] },
  ),
  noExtra: caseAt(PATHS.extras, { 'GET /me/extras': answering([]) }),
  extrasFailure: caseAt(PATHS.extras, { 'GET /me/extras': BROKEN }),
  additions: caseAt(PATHS.sentBeers, () => ({
    'GET /me/additions': answering(
      (
        [
          ['toCheck', 'newBeer'],
          ['approved', 'photo'],
          ['rejected', 'newCode'],
        ] as const
      ).map(([status, kind], place) => ({
        id: status,
        beerId: status === 'approved' ? FACTICE.id : null,
        beerName: status === 'rejected' ? null : FACTICE.name,
        kind,
        status,
        addedAt: daysFromNow(-place),
      })),
    ),
  })),
}

export const appCases = {
  offline: caseAt(PATHS.collection, {}, { isOffline: true }),
  serverDown: caseAt(PATHS.collection, { 'GET /me': BROKEN }),
  tooManyCalls: caseAt(PATHS.collection, { 'GET /me': refusing(TOO_MANY, 'tooManyCalls') }),
  slow: caseAt(PATHS.collection, { 'GET /me': SILENT }),
  crash: caseAt(PATHS.collection, {}, { isCrashing: true }),
  notFound: caseAt('/app/nowhere/at-all'),
  game: caseAt(PATHS.game, {}, { kept: { [RECORD_NAME]: '3' } }),
}
