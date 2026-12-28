import { writtenLog, type DrunkBeer } from '@/shared/drinkLog'
import { PATHS } from '@/shared/paths'
import { answering } from '@/shared/simulation/simulation'
import { EMPTY_COLLECTION, FACTICE, LONG_NAME } from './sampleBeers'
import { caseAt, type SimulatedCase } from './simulatedCase'

const HOUR_MS = 3_600_000
const WEIGHT = 70

type SampleDrink = (now: number) => DrunkBeer

const beer =
  (hoursAgo: number, facts: Partial<DrunkBeer> = {}): SampleDrink =>
  (now) => ({
    name: FACTICE.name,
    centiliters: 33,
    alcoholByVolume: 5,
    drunkAt: now - hoursAgo * HOUR_MS,
    ...facts,
  })

const strong = (hoursAgo: number) =>
  beer(hoursAgo, { name: LONG_NAME, centiliters: 75, alcoholByVolume: 10 })

const afterDrinking =
  (...samples: readonly SampleDrink[]): SimulatedCase =>
  (profile) => {
    const now = Date.now()
    const kept = writtenLog({ weight: WEIGHT, drinks: samples.map((drinkAt) => drinkAt(now)) })
    return caseAt(PATHS.bloodAlcohol, {}, { kept })(profile)
  }

export const toolsCases = {
  oneBeer: afterDrinking(beer(2)),
  evening: afterDrinking(beer(0.5), beer(1.5, { name: null, centiliters: 50 }), beer(3), beer(20)),
  dangerous: afterDrinking(strong(0), strong(1), strong(2)),
  fullLog: afterDrinking(
    ...Array.from({ length: 20 }, (_, place) =>
      beer(place * 2, place % 2 === 0 ? {} : { name: LONG_NAME }),
    ),
  ),
  priceWithoutCollection: caseAt(PATHS.unitPrice, {
    'GET /me/collection': answering(EMPTY_COLLECTION),
  }),
}
