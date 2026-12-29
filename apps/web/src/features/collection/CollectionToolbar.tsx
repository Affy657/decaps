import { ArrowDownUp, Funnel } from 'lucide-react'
import { Chip } from '@/shared/components/Chip/Chip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { isBeerColor } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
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
import { SearchableTools } from './SearchableTools'
import type { Shelf } from './shelf'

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
          {texts.collection.all(countable.length)}
        </Chip>
        {countByColor(countable, filters).map(({ color, count }) => (
          <Chip
            key={color}
            filled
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

type FilterButtonProps = {
  readonly activeCount: number
  readonly onClick: () => void
}

function FilterButton({ activeCount, onClick }: FilterButtonProps) {
  const { collection } = useTexts()
  const isActive = activeCount > 0
  return (
    <IconButton
      icon={Funnel}
      ariaLabel={isActive ? collection.activeFilters(activeCount) : collection.filter}
      variant={isActive ? 'highlighted' : 'raised'}
      onClick={onClick}
    />
  )
}

type CollectionToolbarProps = QuickFiltersProps & {
  readonly shelf: Shelf
  readonly search: string | null
  readonly onSearch: (text: string | null) => void
  readonly onOpenArrange: () => void
  readonly onOpenFilters: () => void
}

export function CollectionToolbar({
  shelf,
  search,
  onSearch,
  onOpenArrange,
  onOpenFilters,
  ...quickFilters
}: CollectionToolbarProps) {
  const texts = useTexts()
  return (
    <div className={styles.toolbar}>
      <SearchableTools
        label={shelf.wordsOf(texts).search}
        search={search}
        onSearch={onSearch}
        buttons={
          <>
            <IconButton
              icon={ArrowDownUp}
              ariaLabel={texts.collection.arrange}
              variant="raised"
              onClick={onOpenArrange}
            />
            {shelf.isFilterable && (
              <FilterButton activeCount={quickFilters.filters.length} onClick={onOpenFilters} />
            )}
          </>
        }
      >
        {shelf.isFilterable && <QuickFilters {...quickFilters} />}
      </SearchableTools>
    </div>
  )
}
