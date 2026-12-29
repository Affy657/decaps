import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Series } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { isLongList } from '@/shared/searchList'
import { matchesSearch } from '@/shared/matchesSearch'
import { sortCrates, type CrateCategory, type SeriesOrder } from './arrangedCrates'
import { formatCrates, seriesCrate, type ShownCrate } from './crates'
import { fillSeries } from './filledSeries'

type Arrangement = {
  readonly category: CrateCategory | null
  readonly order: SeriesOrder
  readonly search: string
}

const holdsFormats = ({ category }: ShownCrate) => category === 'formats'

export function useShownCrates(
  series: readonly Series[],
  collection: readonly CollectedBeer[],
  { category: addressed, order, search }: Arrangement,
) {
  const { story } = useTexts()
  const ofSeries = series.map((one) =>
    seriesCrate(fillSeries(one, collection), story.tell(one.title)),
  )
  const isLong = isLongList(ofSeries)
  const crates = isLong ? [...ofSeries, ...formatCrates(collection)] : ofSeries
  const category = isLong && crates.some((one) => one.category === addressed) ? addressed : null
  const isSearched = isLong && search !== ''
  const shelf = crates.filter((one) => holdsFormats(one) === (category === 'formats'))
  const matches = matchesSearch(search)
  const kept = shelf.filter((one) =>
    isSearched ? matches(one.title) : category === null || one.category === category,
  )
  return {
    crates,
    category,
    isLong,
    isNarrowed: isSearched || category !== null,
    shown: sortCrates(kept, order),
  }
}
