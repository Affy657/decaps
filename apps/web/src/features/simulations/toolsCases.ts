import { writtenComparedPrices } from '@/shared/comparedPrices'
import { writtenLog, type DrunkBeer } from '@/shared/drinkLog'
import { PATHS } from '@/shared/paths'
import { writtenRecentBeers } from '@/shared/recentBeers'
import { answering } from '@/shared/simulation/simulation'
import { EMPTY_COLLECTION, FACTICE, HUGE_COLLECTION, LONG_NAME } from './sampleBeers'
import { caseAt, type SimulatedCase } from './simulatedCase'

const HOUR_MS = 3_600_000
const WEIGHT = 70

type SampleDrink = (now: number) => DrunkBeer

const beer =
  (hoursAgo: number, facts: Partial<DrunkBeer> = {}): SampleDrink =>
  (now) => ({
    name: FACTICE.name,
    choice: `${FACTICE.id} bottle33`,
    centiliters: 33,
    alcoholByVolume: 5,
    drunkAt: now - hoursAgo * HOUR_MS,
    ...facts,
  })

const strong = (hoursAgo: number) =>
  beer(hoursAgo, { name: LONG_NAME, choice: null, centiliters: 75, alcoholByVolume: 10 })

const drinkingAt =
  (weight: number | null) =>
  (...samples: readonly SampleDrink[]): SimulatedCase =>
  (profile) => {
    const now = Date.now()
    const kept = writtenLog({ weight, drinks: samples.map((drinkAt) => drinkAt(now)) })
    return caseAt(PATHS.bloodAlcohol, {}, { kept })(profile)
  }

const afterDrinking = drinkingAt(WEIGHT)

const lastChosen = HUGE_COLLECTION.beers
  .slice(0, 3)
  .flatMap(({ id, formats }) => formats.slice(0, 1).map(({ format }) => `${id} ${format}`))

export const toolsCases = {
  withoutWeight: drinkingAt(null)(beer(1)),
  oneBeer: afterDrinking(beer(2)),
  evening: afterDrinking(
    beer(0.5),
    beer(1.5, { name: null, choice: null, centiliters: 50 }),
    beer(3),
    beer(20),
  ),
  dangerous: afterDrinking(strong(0), strong(1), strong(2)),
  fullLog: afterDrinking(
    ...Array.from({ length: 20 }, (_, place) =>
      beer(place * 2, place % 2 === 0 ? {} : { name: LONG_NAME, choice: null }),
    ),
  ),
  recentBeers: caseAt(
    PATHS.bloodAlcohol,
    { 'GET /me/collection': answering(HUGE_COLLECTION) },
    {
      kept: writtenRecentBeers([
        ...lastChosen,
        { centiliters: 50, alcoholByVolume: 8 },
        { centiliters: 25, alcoholByVolume: 4.5 },
      ]),
    },
  ),
  comparedPrices: caseAt(
    PATHS.unitPrice,
    {},
    {
      kept: writtenComparedPrices(
        Array.from({ length: 20 }, (_, place) => ({
          name: [null, FACTICE.name, LONG_NAME][place % 3] ?? null,
          centiliters: place % 2 === 0 ? 50 : 33,
          alcoholByVolume: 8.6 - (place % 4),
          price: 1.3 + place / 4,
        })),
      ),
    },
  ),
  priceWithoutCollection: caseAt(PATHS.unitPrice, {
    'GET /me/collection': answering(EMPTY_COLLECTION),
  }),
  priceWithHugeCollection: caseAt(PATHS.unitPrice, {
    'GET /me/collection': answering(HUGE_COLLECTION),
  }),
}
