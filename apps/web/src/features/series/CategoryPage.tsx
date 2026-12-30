import { ArrowDownUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { OrderChoice } from '@/features/collection/OrderChoice'
import { SearchButton } from '@/features/collection/SearchButton'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { ToolSearch } from '@/features/collection/ToolSearch'
import { useSearchToggle, type SearchToggle } from '@/features/collection/useSearchToggle'
import { Screen } from '@/features/friends/Screen'
import type { Series } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { matchesSearch } from '@/shared/matchesSearch'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { PATHS } from '@/shared/paths'
import { ResultCount } from '@/shared/ResultCount'
import { useAddressedSearch } from '@/shared/useAddressedSearch'
import { useGoBack } from '@/shared/useGoBack'
import { SERIES_ORDERS, sortCrates, type CrateCategory, type SeriesOrder } from './arrangedCrates'
import styles from './CategoryPage.module.css'
import { Crate } from './Crate'
import type { ShownCrate } from './crates'
import { LoadedSeries } from './LoadedSeries'
import { useArrangement } from './useArrangement'
import { useCrates } from './useCrates'
import { useSeries } from './useSeries'

const NO_SERIES: readonly Series[] = []
const NO_BEERS: readonly CollectedBeer[] = []

const holdsFormats = (category: CrateCategory) => category === 'formats'

const isSearchedFrom = (category: CrateCategory) => (crate: ShownCrate) =>
  holdsFormats(crate.category) === holdsFormats(category)

function useCrateNames(category: CrateCategory): readonly string[] {
  const { data: series = NO_SERIES } = useSeries()
  const { data: collection } = useCollectionQuery()
  const crates = useCrates(series, collection?.beers ?? NO_BEERS)
  return useMemo(
    () => crates.filter(isSearchedFrom(category)).map(({ title }) => title),
    [crates, category],
  )
}

type CratesProps = {
  readonly category: CrateCategory
  readonly order: SeriesOrder
  readonly search: string
  readonly series: readonly Series[]
  readonly collection: readonly CollectedBeer[]
}

function Crates({ category, order, search, series, collection }: CratesProps) {
  const { series: texts } = useTexts()
  const matches = matchesSearch(search)
  const isSearched = search !== ''
  const shown = sortCrates(
    useCrates(series, collection).filter((crate) =>
      isSearched
        ? isSearchedFrom(category)(crate) && matches(crate.title)
        : crate.category === category,
    ),
    order,
  )
  const nothing = holdsFormats(category) ? texts.noBeer : texts.nothing
  return (
    <>
      <ResultCount count={isSearched ? shown.length : null} nothing={nothing} />
      {shown.length > 0 ? (
        <ul className={styles.crates} aria-label={texts.title}>
          {shown.map((crate, place) => (
            <NearbyItem key={crate.id} name={`crate-${crate.id}`} place={place}>
              <Crate crate={crate} />
            </NearbyItem>
          ))}
        </ul>
      ) : (
        <p className={styles.nothing}>{nothing}</p>
      )}
    </>
  )
}

type ToolsProps = {
  readonly label: string
  readonly toggle: SearchToggle
}

function Tools({ label, toggle }: ToolsProps) {
  const { common, series: texts } = useTexts()
  const { order, arrange } = useArrangement()
  const [isSorting, setIsSorting] = useState(false)
  return (
    <>
      <SearchButton label={label} search={toggle} variant="highlighted" />
      <IconButton
        icon={ArrowDownUp}
        ariaLabel={texts.sort}
        variant="highlighted"
        onClick={() => setIsSorting(true)}
      />
      <Sheet
        open={isSorting}
        title={texts.sort}
        closeLabel={common.close}
        onClose={() => setIsSorting(false)}
      >
        <fieldset className={styles.orders} aria-label={texts.sort}>
          <OrderChoice
            orders={SERIES_ORDERS}
            names={texts.orders}
            chosen={order}
            onChoose={(chosen) => arrange({ order: chosen })}
          />
        </fieldset>
      </Sheet>
    </>
  )
}

export function CategoryPage({ category }: { readonly category: CrateCategory }) {
  const { series: texts } = useTexts()
  const { order } = useArrangement()
  const [search, setSearch] = useAddressedSearch()
  const [isSearching, setIsSearching] = useState(search !== '')
  const toggle = useSearchToggle(isSearching ? search : null, (text) => {
    setIsSearching(text !== null)
    setSearch(text ?? '')
  })
  const label = holdsFormats(category) ? texts.searchBeer : texts.search
  return (
    <Screen
      title={texts.categoryNames[category]}
      onBack={useGoBack(PATHS.series)}
      aboveBar
      aside={<Tools label={label} toggle={toggle} />}
    >
      <ToolSearch label={label} names={useCrateNames(category)} search={toggle} />
      <LoadedSeries>
        {(series, collection) => <Crates {...{ category, order, search, series, collection }} />}
      </LoadedSeries>
    </Screen>
  )
}
