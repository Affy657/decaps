import { useMemo } from 'react'
import { Chip } from '@/shared/components/Chip/Chip'
import { useTexts } from '@/shared/i18n/useTexts'
import { ArrangeButton } from './ArrangeButton'
import chipStyles from './Chips.module.css'
import type { CollectedBeer } from './collectedBeer'
import {
  countByColor,
  countByShortcut,
  filterBeers,
  formatsAmong,
  toggleFilter,
  withoutColors,
  withoutQuickFilters,
  type CollectionFilter,
  type FilterChange,
} from './collectionFilters'
import styles from './CollectionToolbar.module.css'
import { formatName } from './formatName'
import { Heart } from './Heart'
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
  const { all, colorGroups, filterGroups, opinions, quickFilters, strengths } = texts.collection
  const shortcuts = {
    liked: { name: opinions.liked, icon: <Heart flat /> },
    alcoholFree: { name: strengths.alcoholFree, icon: undefined },
  }
  const countable = filterBeers(beers, withoutColors(filters))
  const chosenFormats = formatsAmong(filters)
  return (
    <>
      {chosenFormats.length > 0 && (
        <fieldset className={chipStyles.chips} aria-label={filterGroups.format}>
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
      <fieldset className={chipStyles.chips} aria-label={quickFilters}>
        <Chip
          selected={withoutQuickFilters(filters).length === filters.length}
          onClick={() => onFilter(withoutQuickFilters)}
        >
          {all}
        </Chip>
        {countByShortcut(beers, filters).map(({ shortcut, count }) => (
          <Chip
            key={shortcut}
            icon={shortcuts[shortcut].icon}
            selected={filters.includes(shortcut)}
            onClick={() => onFilter((current) => toggleFilter(current, shortcut))}
          >
            {`${shortcuts[shortcut].name} ${count}`}
          </Chip>
        ))}
        {countByColor(countable, filters).map(({ color, count }) => (
          <Chip
            key={color}
            beerColor={color}
            selected={filters.includes(color)}
            onClick={() => onFilter((current) => toggleFilter(current, color))}
          >
            {`${colorGroups[color]} ${count}`}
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
