import type { AdditionAnswer, BeerSuggestion, OwnedBeer, OwnedExtra } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { toGtin } from '@/shared/domain/gtin'
import type { PhotoProblem } from '@/shared/domain/photoProblem'
import { PATHS } from '@/shared/paths'
import {
  answering,
  answeringLast,
  BROKEN,
  refusing,
  type Simulation,
} from '@/shared/simulation/simulation'
import type { SimulatedAnswers, SimulatedReplies } from '@/shared/simulation/simulatedAnswers'
import { daysFromNow } from './daysFromNow'
import {
  catalogBeerOf,
  LAST_BEER_SERIES,
  NEARLY_EMPTY,
  NEVER_PHOTOGRAPHED,
  SERIES_TO_FILL,
} from './sampleBeers'
import { collectionUntilPhoto } from './sampleCollections'
import { CROWD_WITH_BEER } from './sampleFriends'
import {
  EXTRAS,
  HUGE_EXTRAS,
  LONG_NAMED_CAN,
  OWNED_GULL,
  OWNED_PHOTOGRAPHED_CAN,
} from './sampleExtras'
import {
  ALCOHOL_FREE_TWIN,
  DISCOVERY,
  FIRST_BEER,
  LEVEL_GAINED,
  LIMIT_REACHED,
  LONG_NAMED,
  LOOK_ALIKE,
  LOOK_ALIKES,
  MANY_FORMATS_OWNED,
  NEW_BEER,
  OUTCOMES,
  SENT_BY_FRIEND,
  TIER_GAINED,
  toAdd,
  type AnswerTo,
} from './sampleScans'
import { caseAt } from './simulatedCase'

const BLOCK_DAYS = 30
const FORBIDDEN = 403
const CONFLICT = 409
const TOO_MANY = 429

const CAMERA_OPENED = { camera: 'allowed' }

const scannedCode = toGtin('2000000000015', 'ean_13')

const canCode = toGtin('9002490999995', 'ean_13')

const afterScan = (
  lookUp: SimulatedReplies<AdditionAnswer>,
  answers: SimulatedAnswers = {},
  facts: Partial<Simulation> = {},
) => caseAt(PATHS.scan, { 'GET /codes/{gtin}': lookUp, ...answers }, { scannedCode, ...facts })

const scanning = (answer: AdditionAnswer) => afterScan(answering(answer))

const owning = (beer: OwnedBeer): SimulatedAnswers => ({
  'GET /me/collection': collectionUntilPhoto(beer),
  'GET /beers/{beer}': answering(catalogBeerOf(beer)),
})

const friendsWith = (beer: OwnedBeer, isUnseen: boolean) =>
  isUnseen ? [] : catalogBeerOf(beer).friends

const beforeAdding = (answer: AnswerTo<'newBeer'>, format: BeerFormat | null = 'bottle33') => {
  const { beer, sentBy, discovered } = answer
  const catalogBeer = { ...catalogBeerOf(beer), friends: friendsWith(beer, discovered), sentBy }
  return toAdd(answer, catalogBeer, format)
}

const tasting = (
  answer: AnswerTo<'newBeer'>,
  additions: SimulatedReplies<AdditionAnswer>,
  format?: BeerFormat | null,
) =>
  afterScan(answering(beforeAdding(answer, format)), {
    'POST /me/scans': additions,
    ...owning(answer.beer),
  })

const adding = (answer: AnswerTo<'newBeer'>, answers: SimulatedAnswers = {}) =>
  afterScan(answering(beforeAdding(answer)), {
    'POST /me/scans': answering(answer),
    ...owning(answer.beer),
    ...answers,
  })

const sendingUnknown = (
  answer: AnswerTo<'unknownCode'>,
  lookAlikes: readonly BeerSuggestion[] = [],
  facts: Partial<Simulation> = {},
) =>
  afterScan(
    answering(answer),
    {
      'GET /beers': answering([...lookAlikes]),
      'POST /codes': answering(NEW_BEER),
      ...owning(NEW_BEER.beer),
    },
    facts,
  )

const scanningOther = (digits: string) =>
  sendingUnknown(OUTCOMES.unknownCode, [], { scannedCode: toGtin(digits, 'ean_13') })

const photographing = (photoProblem: PhotoProblem) =>
  sendingUnknown(OUTCOMES.unknownCode, [], { photoProblem })

const scanningCan = (answer: AnswerTo<'notABeer'>, kept: SimulatedReplies<OwnedExtra[]>) =>
  afterScan(answering(answer), {
    'PUT /me/extras/{extra}': kept,
  })

const ADDED_CAN: AnswerTo<'notABeer'> = {
  ...OUTCOMES.notABeer,
  extra: OWNED_PHOTOGRAPHED_CAN.extra,
  owned: OWNED_PHOTOGRAPHED_CAN,
}

const sendingCan = (sent: SimulatedReplies<AdditionAnswer>, facts: Partial<Simulation> = {}) =>
  afterScan(
    answering(OUTCOMES.unknownCode),
    { 'POST /me/extras': sent, 'PUT /me/extras/{extra}': answering(EXTRAS) },
    { scannedCode: canCode, ...facts },
  )

type StepOnTheWay = 'notOwned' | 'otherFormatOwned' | 'formatNeeded'
type OutcomeCases = Record<
  Exclude<AdditionAnswer['outcome'], StepOnTheWay>,
  ReturnType<typeof scanning>
>

const KNOWN_BY_A_CROWD = { ...catalogBeerOf(NEW_BEER.beer), friends: CROWD_WITH_BEER }

const outcomeCases = {
  newBeer: adding(NEW_BEER),
  newFormat: afterScan(answering(OUTCOMES.otherFormatOwned), {
    'POST /me/scans': answering(OUTCOMES.newFormat),
    ...owning(OUTCOMES.newFormat.beer),
  }),
  alreadyOwned: afterScan(answering(OUTCOMES.alreadyOwned), owning(OUTCOMES.alreadyOwned.beer)),
  limitReached: tasting(NEW_BEER, [answering(LIMIT_REACHED), answering(NEW_BEER)]),
  pack: scanning(OUTCOMES.pack),
  notABeer: scanningCan(OUTCOMES.notABeer, answering(EXTRAS)),
  unknownCode: sendingUnknown(OUTCOMES.unknownCode),
} satisfies OutcomeCases

const { limitReached, pack, notABeer, unknownCode, ...foundOutcomes } = outcomeCases

export const scanCases = {
  ...foundOutcomes,
  formatNeeded: tasting(NEW_BEER, answering({ ...NEW_BEER, isFormatPicked: true }), null),
  firstBeer: adding(FIRST_BEER),
  discovery: adding(DISCOVERY),
  addedWithoutPhoto: adding({ ...NEW_BEER, beer: NEVER_PHOTOGRAPHED }),
  addedNearlyEmpty: adding({ ...NEW_BEER, beer: NEARLY_EMPTY }),
  levelGained: adding(LEVEL_GAINED),
  tierGained: adding(TIER_GAINED),
  sentByFriend: adding(SENT_BY_FRIEND),
  seriesAdvanced: adding(NEW_BEER, {
    'GET /series': answering([SERIES_TO_FILL, LAST_BEER_SERIES]),
  }),
  longName: adding(LONG_NAMED),
  atFriends: adding(NEW_BEER, {
    'GET /codes/{gtin}': answering(toAdd(NEW_BEER, KNOWN_BY_A_CROWD, 'bottle33')),
    'GET /beers/{beer}': answering(KNOWN_BY_A_CROWD),
  }),
  manyFormats: afterScan(answering(MANY_FORMATS_OWNED), {
    'POST /me/scans': answering(OUTCOMES.newFormat),
    ...owning(MANY_FORMATS_OWNED.beer),
  }),
}

export const unknownCodeCases = {
  unknownCode,
  firstAddition: sendingUnknown({ ...OUTCOMES.unknownCode, isFirstAddition: true }),
  lookAlike: sendingUnknown(OUTCOMES.unknownCode, [LOOK_ALIKE]),
  manyLookAlikes: sendingUnknown(OUTCOMES.unknownCode, LOOK_ALIKES),
  firstToFind: afterScan(answering(OUTCOMES.unknownCode), {
    'GET /beers': answering([]),
    'POST /codes': answering(DISCOVERY),
    ...owning(DISCOVERY.beer),
  }),
  alcoholFree: afterScan(answering(OUTCOMES.unknownCode), {
    'GET /beers': [answering([LOOK_ALIKE, ALCOHOL_FREE_TWIN]), answering([ALCOHOL_FREE_TWIN])],
    'POST /codes': answering(NEW_BEER),
    ...owning(NEW_BEER.beer),
  }),
  photoTooDark: photographing('dark'),
  photoTinted: photographing('tinted'),
  photoBlurry: photographing('blurry'),
  book: scanningOther('9782000000013'),
  toothpaste: scanningOther('8718951000018'),
  shampoo: scanningOther('3600542000017'),
  toiletPaper: scanningOther('3133200000017'),
  pasta: scanningOther('8076800000016'),
  petFood: scanningOther('3065890000018'),
  water: scanningOther('3068320000015'),
  anything: scanningOther('8000500000014'),
}

export const canCases = {
  notABeer,
  ownedCan: scanningCan({ ...OUTCOMES.notABeer, owned: OWNED_GULL }, answering(EXTRAS)),
  longNamedCan: scanningCan(
    { ...OUTCOMES.notABeer, extra: LONG_NAMED_CAN },
    answering(HUGE_EXTRAS),
  ),
  unknownCan: sendingCan(answering(ADDED_CAN)),
  canOfABeer: sendingCan(refusing(CONFLICT, 'codeTaken')),
  failedCan: scanningCan(OUTCOMES.notABeer, [BROKEN, answering(EXTRAS)]),
}

export const scanTroubleCases = {
  limitReached,
  limitOnNewCode: scanning({ ...LIMIT_REACHED, scannedBeer: null }),
  additionsBlocked: caseAt(
    PATHS.scan,
    (profile) => ({
      'GET /me': answering({
        ...profile,
        additionsBlocked: true,
        additionsBlockedUntil: daysFromNow(BLOCK_DAYS),
      }),
      'GET /codes/{gtin}': answering(OUTCOMES.unknownCode),
      'POST /codes': refusing(FORBIDDEN, 'additionsBlocked'),
      'POST /me/extras': refusing(FORBIDDEN, 'additionsBlocked'),
    }),
    { scannedCode },
  ),
  pack,
  offlineAddition: afterScan(answeringLast(beforeAdding(NEW_BEER)), {
    'POST /me/scans': answering(NEW_BEER),
    ...owning(NEW_BEER.beer),
  }),
  failedAddition: tasting(NEW_BEER, [BROKEN, answering(NEW_BEER)]),
  offline: afterScan(BROKEN, {}, { isOffline: true }),
  serverDown: afterScan(BROKEN),
  tooManyCalls: afterScan(refusing(TOO_MANY, 'tooManyCalls')),
  cameraDenied: caseAt(PATHS.scan, {}, { cameraProblem: 'NotAllowedError', kept: CAMERA_OPENED }),
  cameraMissing: caseAt(PATHS.scan, {}, { cameraProblem: 'NotFoundError', kept: CAMERA_OPENED }),
}
