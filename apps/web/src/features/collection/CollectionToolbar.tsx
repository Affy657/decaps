import { useMemo } from 'react'
import { Chip } from '@/shared/components/Chip/Chip'
import { isBeerColor } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { ArrangeButton } from './ArrangeButton'
import chipStyles from './Chips.module.css'
import type { CollectedBeer } from './collectedBeer'
import {
  countByColor,
  filterBeers,
  formatsAmong,
  toggleFilter,
  withoutColors,
  type CollectionFilter,
  type FilterChange,
} from './collectionFilters'
import styles from './CollectionToolbar.module.css'
import { formatName } from './formatName'
import type { Shelf } from './shelf'
import { ToolRow } from './ToolRow'
import type { SearchToggle } from './useSearchToggle'

type QuickFiltersProps = {
  readonly beers: readonly CollectedBeer[]
  readonly filters: readonly CollectionFilter[]
  readonly onFilter: (change: FilterChange) => void
}

function QuickFilters({ beers, filters, onFilter }: QuickFiltersProps) {
  const texts = useTexts()
  const countable = filterBeers(beers, withoutColors(filters))
  const chosenFormats = formatsAmong(filters)
  return (
    <>
      {chosenFormats.length > 0 && (
        <fieldset className={chipStyles.chips} aria-label={texts.collection.filterGroups.format}>
          {chosenFormats.map((format) => (
            <Chip
              key={format}
              selected
              onClick={() => onFilter((current) => toggleFilter(current, format))}
            >
              {formatName(format, texts)}
            </Chip>
          ))}
        </fieldset>
      )}
      <fieldset className={chipStyles.chips} aria-label={texts.collection.colors}>
        <Chip selected={!filters.some(isBeerColor)} onClick={() => onFilter(withoutColors)}>
          {texts.collection.all}
        </Chip>
        {countByColor(countable, filters).map(({ color, count }) => (
          <Chip
            key={color}
            beerColor={color}
            selected={filters.includes(color)}
            onClick={() => onFilter((current) => toggleFilter(current, color))}
          >
            {`${texts.collection.colorGroups[color]} ${count}`}
          </Chip>
        ))}
      </fieldset>
    </>
  )
}

type CollectionToolbarProps = QuickFiltersProps & {
  readonly shelf: Shelf
  readonly search: SearchToggle
  readonly onOpenArrange: () => void
}

export function CollectionToolbar({
  shelf,
  search,
  onOpenArrange,
  ...quickFilters
}: CollectionToolbarProps) {
  const texts = useTexts()
  const { beers, filters } = quickFilters
  const names = useMemo(() => filterBeers(beers, filters).map(({ name }) => name), [beers, filters])
  return (
    <div className={styles.toolbar}>
      <ToolRow
        label={shelf.wordsOf(texts).search}
        names={names}
        search={search}
        buttons={
          <ArrangeButton
            isFilterable={shelf.isFilterable}
            activeCount={filters.length}
            onClick={onOpenArrange}
          />
        }
      >
        {shelf.isFilterable && <QuickFilters {...quickFilters} />}
      </ToolRow>
    </div>
  )
}
