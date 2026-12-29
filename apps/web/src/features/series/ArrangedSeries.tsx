import { useState } from 'react'
import { OrderChoice } from '@/features/collection/OrderChoice'
import { ResultCount } from '@/shared/ResultCount'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { searchList } from '@/shared/searchList'
import { useAddressedSearch } from '@/shared/useAddressedSearch'
import { SERIES_ORDERS, sortSeries } from './arrangedSeries'
import styles from './ArrangedSeries.module.css'
import { Crate } from './Crate'
import type { FilledSeries } from './filledSeries'
import { SeriesTools } from './SeriesTools'
import { useArrangement } from './useArrangement'

export function ArrangedSeries({ series }: { readonly series: readonly FilledSeries[] }) {
  const { common, series: texts, story } = useTexts()
  const { category: addressed, order, arrange } = useArrangement()
  const category = series.some((one) => one.category === addressed) ? addressed : null
  const [search, setSearch] = useAddressedSearch()
  const [isSearching, setIsSearching] = useState(search !== '')
  const [isSorting, setIsSorting] = useState(false)
  const nameOf = ({ title }: FilledSeries) => story.tell(title)
  const { isLong, found } = searchList(series, nameOf, search)
  const isNarrowed = isLong && search === '' && category !== null
  const kept = isNarrowed ? found.filter((one) => one.category === category) : found
  return (
    <>
      {isLong && (
        <SeriesTools
          series={series}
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
      <ResultCount
        count={isNarrowed || search !== '' ? kept.length : null}
        nothing={texts.nothing}
      />
      {kept.length > 0 ? (
        <ul className={styles.crates} aria-label={texts.title}>
          {sortSeries(kept, order, nameOf).map((one) => (
            <li key={one.id}>
              <Crate series={one} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.nothing}>{texts.nothing}</p>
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
            chosen={order}
            onChoose={(chosen) => arrange({ order: chosen })}
          />
        </fieldset>
      </Sheet>
    </>
  )
}
