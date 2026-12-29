import { useState } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { OrderChoice } from '@/features/collection/OrderChoice'
import type { Series } from '@/shared/api/client'
import { ResultCount } from '@/shared/ResultCount'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { useAddressedSearch } from '@/shared/useAddressedSearch'
import { SERIES_ORDERS } from './arrangedCrates'
import styles from './ArrangedSeries.module.css'
import { Crate } from './Crate'
import { SeriesTools } from './SeriesTools'
import { useArrangement } from './useArrangement'
import { useShownCrates } from './useShownCrates'

type ArrangedSeriesProps = {
  readonly series: readonly Series[]
  readonly collection: readonly CollectedBeer[]
}

export function ArrangedSeries({ series, collection }: ArrangedSeriesProps) {
  const { common, series: texts } = useTexts()
  const { arrange, ...arrangement } = useArrangement()
  const [search, setSearch] = useAddressedSearch()
  const [isSearching, setIsSearching] = useState(search !== '')
  const [isSorting, setIsSorting] = useState(false)
  const view = useShownCrates(series, collection, { ...arrangement, search })
  const { crates, category, shown } = view
  const nothing = category === 'formats' ? texts.noBeer : texts.nothing
  return (
    <>
      {view.isLong && (
        <SeriesTools
          crates={crates}
          category={category}
          search={isSearching ? search : null}
          onCategory={(chosen) => arrange({ category: chosen })}
          onSearch={(text) => {
            setIsSearching(text !== null)
            setSearch(text ?? '')
          }}
          onOpenOrders={() => setIsSorting(true)}
        />
      )}
      <ResultCount count={view.isNarrowed ? shown.length : null} nothing={nothing} />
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
            chosen={arrangement.order}
            onChoose={(order) => arrange({ order })}
          />
        </fieldset>
      </Sheet>
    </>
  )
}
