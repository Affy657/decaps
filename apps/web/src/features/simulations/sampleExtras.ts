import { photoOf } from '@/features/beers/beerPhotos'
import type { Extra, MemberExtra, OwnedExtra } from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'
import { LONG_NAME } from './sampleBeers'

const FLAVORS = ['Original', 'Pastèque', 'Citron', 'Myrtille', 'Abricot'] as const
const RATINGS = [4, 2.5, 3.5, 5, null] as const
const CROWD = 180

const canOf = (flavor: string): Extra => ({
  id: `turbo-mouette-${flavor.toLowerCase()}`,
  name: `Turbo Mouette ${flavor}`,
  family: 'energyDrink',
  format: 'slimCan25',
  catalogPhoto: null,
  ownPhoto: null,
})

const ownedCan = (extra: Extra, place: number): OwnedExtra => ({
  extra,
  addedAt: daysFromNow(-place),
  rating: RATINGS[place % RATINGS.length] ?? null,
  liked: place % RATINGS.length === 0,
})

export const GULL = canOf('Original')
export const LONG_NAMED_CAN: Extra = { ...GULL, id: 'long-can', name: LONG_NAME }
export const EXTRAS = FLAVORS.map((flavor, place) => ownedCan(canOf(flavor), place))
export const seenByOthers = (extras: readonly OwnedExtra[]): MemberExtra[] =>
  extras.map(({ extra, addedAt, rating }) => ({ extra, addedAt, rating }))
export const OWNED_GULL = ownedCan(GULL, 0)
export const OWNED_PHOTOGRAPHED_CAN = ownedCan(
  {
    ...GULL,
    id: 'turbo-mouette',
    name: 'Turbo Mouette',
    ownPhoto: photoOf(GULL) ?? null,
  },
  0,
)
export const HUGE_EXTRAS = [
  ownedCan(LONG_NAMED_CAN, 0),
  ...Array.from({ length: CROWD - 1 }, (_, place) =>
    ownedCan({ ...canOf(FLAVORS[place % FLAVORS.length] ?? ''), id: `can-${place}` }, place + 1),
  ),
]
