import { toCollectedBeer, type CollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import type { Series, ShownBeer } from '@/shared/api/client'

export const shownBeerOf = (id: string): ShownBeer => ({
  id,
  name: `Bière ${id}`,
  color: 'blonde',
  format: 'can50',
  catalogPhoto: null,
  isToFind: false,
})

export const seriesOf = (id: string, beers: readonly string[]): Series => ({
  id,
  category: 'theme',
  title: { french: `Série ${id}`, english: `${id} series` },
  story: null,
  beers: beers.map(shownBeerOf),
})

export const ownedBeerOf = (id: string): CollectedBeer =>
  toCollectedBeer(ownedBeer({ id, name: `Bière ${id}` }))
