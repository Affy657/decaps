import type { AdditionAnswer } from '@/shared/api/client'
import { toGtin } from '@/shared/domain/gtin'
import { PATHS } from '@/shared/paths'
import { answering, BROKEN, refusing, type Simulation } from '@/shared/simulation/simulation'
import type { SimulatedAnswers, SimulatedReplies } from '@/shared/simulation/simulatedAnswers'
import { daysFromNow } from './daysFromNow'
import {
  FIRST_BEER,
  LEVEL_GAINED,
  LIMIT_REACHED,
  LONG_NAMED,
  NEW_BEER,
  OUTCOMES,
  SENT_BY_FRIEND,
  TIER_GAINED,
} from './sampleScans'
import { caseAt } from './simulatedCase'

const BLOCK_DAYS = 30
const FORBIDDEN = 403

const CAMERA_OPENED = { camera: 'allowed' }

const scannedCode = toGtin('2000000000015', 'ean_13')

const afterScan = (
  lookUp: SimulatedReplies<AdditionAnswer>,
  answers: SimulatedAnswers = {},
  facts: Partial<Simulation> = {},
) => caseAt(PATHS.scan, { 'GET /codes/{gtin}': lookUp, ...answers }, { scannedCode, ...facts })

const scanning = (answer: AdditionAnswer) => afterScan(answering(answer))

type OutcomeCases = Record<AdditionAnswer['outcome'], ReturnType<typeof scanning>>

const outcomeCases = {
  newBeer: scanning(OUTCOMES.newBeer),
  newFormat: scanning(OUTCOMES.newFormat),
  alreadyOwned: scanning(OUTCOMES.alreadyOwned),
  notOwned: scanning(OUTCOMES.notOwned),
  otherFormatOwned: afterScan(answering(OUTCOMES.otherFormatOwned), {
    'POST /me/scans': answering(OUTCOMES.newFormat),
  }),
  formatNeeded: scanning(OUTCOMES.formatNeeded),
  limitReached: afterScan([answering(LIMIT_REACHED), answering(NEW_BEER)]),
  pack: scanning(OUTCOMES.pack),
  unknownCode: scanning(OUTCOMES.unknownCode),
} satisfies OutcomeCases

export const scanCases = {
  ...outcomeCases,
  firstBeer: scanning(FIRST_BEER),
  levelGained: scanning(LEVEL_GAINED),
  tierGained: scanning(TIER_GAINED),
  sentByFriend: scanning(SENT_BY_FRIEND),
  longName: scanning(LONG_NAMED),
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
  cameraDenied: caseAt(PATHS.scan, {}, { cameraProblem: 'NotAllowedError', kept: CAMERA_OPENED }),
  cameraMissing: caseAt(PATHS.scan, {}, { cameraProblem: 'NotFoundError', kept: CAMERA_OPENED }),
}
