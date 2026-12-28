import type { AdditionAnswer, OwnedBeer } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { toGtin } from '@/shared/domain/gtin'
import { PATHS } from '@/shared/paths'
import { answering, BROKEN, refusing, type Simulation } from '@/shared/simulation/simulation'
import type { SimulatedAnswers, SimulatedReplies } from '@/shared/simulation/simulatedAnswers'
import { daysFromNow } from './daysFromNow'
import { catalogBeerOf, COLLECTION } from './sampleBeers'
import {
  DISCOVERY,
  FIRST_BEER,
  LEVEL_GAINED,
  LIMIT_REACHED,
  LONG_NAMED,
  NEW_BEER,
  OUTCOMES,
  SENT_BY_FRIEND,
  TIER_GAINED,
  type AnswerTo,
} from './sampleScans'
import { caseAt } from './simulatedCase'

const BLOCK_DAYS = 30
const FORBIDDEN = 403
const TOO_MANY = 429

const CAMERA_OPENED = { camera: 'allowed' }

const scannedCode = toGtin('2000000000015', 'ean_13')

const afterScan = (
  lookUp: SimulatedReplies<AdditionAnswer>,
  answers: SimulatedAnswers = {},
  facts: Partial<Simulation> = {},
) => caseAt(PATHS.scan, { 'GET /codes/{gtin}': lookUp, ...answers }, { scannedCode, ...facts })

const scanning = (answer: AdditionAnswer) => afterScan(answering(answer))

const owning = (beer: OwnedBeer): SimulatedAnswers => ({
  'GET /me/collection': answering({
    ...COLLECTION,
    beers: [beer, ...COLLECTION.beers.filter(({ id }) => id !== beer.id)],
  }),
  'GET /beers/{beer}': answering(catalogBeerOf(beer)),
})

const tasting = (
  { beer, sentBy }: AnswerTo<'newBeer'>,
  additions: SimulatedReplies<AdditionAnswer>,
  format: BeerFormat | null = 'bottle33',
) =>
  afterScan(
    answering({ outcome: 'notOwned', catalogBeer: { ...catalogBeerOf(beer), sentBy }, format }),
    { 'POST /me/scans': additions, ...owning(beer) },
  )

const adding = (answer: AnswerTo<'newBeer'>) => tasting(answer, answering(answer))

const sendingUnknown = (answer: AnswerTo<'unknownCode'>) =>
  afterScan(answering(answer), {
    'POST /codes': answering(NEW_BEER),
    ...owning(NEW_BEER.beer),
  })

type StepOnTheWay = 'notOwned' | 'otherFormatOwned'
type OutcomeCases = Record<
  Exclude<AdditionAnswer['outcome'], StepOnTheWay>,
  ReturnType<typeof scanning>
>

const outcomeCases = {
  newBeer: adding(NEW_BEER),
  newFormat: afterScan(answering(OUTCOMES.otherFormatOwned), {
    'POST /me/scans': answering(OUTCOMES.newFormat),
    ...owning(OUTCOMES.newFormat.beer),
  }),
  alreadyOwned: afterScan(answering(OUTCOMES.alreadyOwned), owning(OUTCOMES.alreadyOwned.beer)),
  formatNeeded: tasting(
    NEW_BEER,
    [answering(OUTCOMES.formatNeeded), answering({ ...NEW_BEER, isFormatPicked: true })],
    null,
  ),
  limitReached: tasting(NEW_BEER, [answering(LIMIT_REACHED), answering(NEW_BEER)]),
  pack: scanning(OUTCOMES.pack),
  unknownCode: sendingUnknown(OUTCOMES.unknownCode),
} satisfies OutcomeCases

export const scanCases = {
  ...outcomeCases,
  firstAddition: sendingUnknown({ ...OUTCOMES.unknownCode, isFirstAddition: true }),
  firstBeer: adding(FIRST_BEER),
  discovery: adding(DISCOVERY),
  levelGained: adding(LEVEL_GAINED),
  tierGained: adding(TIER_GAINED),
  sentByFriend: adding(SENT_BY_FRIEND),
  longName: adding(LONG_NAMED),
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
    }),
    { scannedCode },
  ),
  offline: afterScan(BROKEN, {}, { isOffline: true }),
  serverDown: afterScan(BROKEN),
  tooManyCalls: afterScan(refusing(TOO_MANY, 'tooManyCalls')),
  cameraDenied: caseAt(PATHS.scan, {}, { cameraProblem: 'NotAllowedError', kept: CAMERA_OPENED }),
  cameraMissing: caseAt(PATHS.scan, {}, { cameraProblem: 'NotFoundError', kept: CAMERA_OPENED }),
}
