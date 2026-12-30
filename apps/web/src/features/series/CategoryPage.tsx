import { ArrowDownUp } from 'lucide-react'
import { useState } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { OrderChoice } from '@/features/collection/OrderChoice'
import { SearchButton } from '@/features/collection/SearchButton'
import { ToolSearch } from '@/features/collection/ToolSearch'
import { useSearchToggle, type SearchToggle } from '@/features/collection/useSearchToggle'
import { Screen } from '@/features/friends/Screen'
import type { Series } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { matchesSearch } from '@/shared/matchesSearch'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { ResultCount } from '@/shared/ResultCount'
import { useAddressedSearch } from '@/shared/useAddressedSearch'
import { useGoBack } from '@/shared/useGoBack'
import { SERIES_ORDERS, sortCrates, type CrateCategory, type SeriesOrder } from './arrangedCrates'
import styles from './CategoryPage.module.css'
import { Crate } from './Crate'
import { GhostCrates } from './GhostCrates'
import { LoadedMemberSeries } from './LoadedMemberSeries'
import { LoadedSeries, type LoadedSeriesProps } from './LoadedSeries'
import { shelvesPath, useArrangement } from './useArrangement'
import { useCrates } from './useCrates'

const holdsFormats = (category: CrateCategory) => category === 'formats'

type CratesProps = {
  readonly category: CrateCategory
  readonly order: SeriesOrder
  readonly label: string
  readonly toggle: SearchToggle
  readonly username: string | undefined
  readonly series: readonly Series[]
  readonly collection: readonly CollectedBeer[]
}

function Crates({ category, order, label, toggle, username, series, collection }: CratesProps) {
  const { series: texts } = useTexts()
  const search = toggle.text ?? ''
  const matches = matchesSearch(search)
  const isSearched = search !== ''
  const crates = useCrates(series, collection, username)
  const searched = crates.filter((crate) => holdsFormats(crate.category) === holdsFormats(category))
  const shown = sortCrates(
    isSearched
      ? searched.filter(({ title }) => matches(title))
      : crates.filter((crate) => crate.category === category),
    order,
  )
  const nothing = holdsFormats(category) ? texts.noBeer : texts.nothing
  return (
    <>
      <ToolSearch label={label} names={searched.map(({ title }) => title)} search={toggle} />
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

type CategoryPageProps = {
  readonly category: CrateCategory
  readonly username?: string
}

export function CategoryPage({ category, username }: CategoryPageProps) {
  const { series: texts } = useTexts()
  const { order } = useArrangement()
  const [search, setSearch] = useAddressedSearch()
  const [isSearching, setIsSearching] = useState(search !== '')
  const toggle = useSearchToggle(isSearching ? search : null, (text) => {
    setIsSearching(text !== null)
    setSearch(text ?? '')
  })
  const showCrates: LoadedSeriesProps['children'] = (series, collection) => (
    <Crates {...{ category, order, label, toggle, username, series, collection }} />
  )
  const label = holdsFormats(category) ? texts.searchBeer : texts.search
  return (
    <Screen
      title={texts.categoryNames[category]}
      onBack={useGoBack(shelvesPath(username))}
      aboveBar
      aside={<Tools label={label} toggle={toggle} />}
    >
      {username === undefined ? (
        <LoadedSeries loading={<GhostCrates />}>{showCrates}</LoadedSeries>
      ) : (
        <LoadedMemberSeries username={username} loading={<GhostCrates />}>
          {showCrates}
        </LoadedMemberSeries>
      )}
    </Screen>
  )
}
