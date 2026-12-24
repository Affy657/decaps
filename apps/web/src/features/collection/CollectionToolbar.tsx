import { ArrowDownUp, Funnel } from 'lucide-react'
import { Chip } from '@/shared/components/Chip/Chip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import type { CollectedBeer } from './collectedBeer'
import {
  countByColor,
  filterBeers,
  toggleFilter,
  withoutColors,
  type CollectionFilter,
  type FilterChange,
} from './collectionFilters'
import styles from './CollectionToolbar.module.css'

type CollectionToolbarProps = {
  readonly beers: readonly CollectedBeer[]
  readonly filters: readonly CollectionFilter[]
  readonly onFilter: (change: FilterChange) => void
  readonly onOpenArrange: () => void
  readonly onOpenFilters: () => void
}

export function CollectionToolbar({
  beers,
  filters,
  onFilter,
  onOpenArrange,
  onOpenFilters,
}: CollectionToolbarProps) {
  const texts = useTexts()
  const colorless = withoutColors(filters)
  const countable = filterBeers(beers, colorless)
  const hasColor = BEER_COLORS.some((color) => filters.includes(color))

  return (
    <div className={styles.toolbar}>
      <div className={styles.buttons}>
        <IconButton
          icon={ArrowDownUp}
          ariaLabel={texts.collection.arrange}
          variant="raised"
          onClick={onOpenArrange}
        />
        <IconButton
          icon={Funnel}
          ariaLabel={
            filters.length === 0
              ? texts.collection.filter
              : texts.collection.activeFilters(filters.length)
          }
          variant={filters.length === 0 ? 'raised' : 'highlighted'}
          onClick={onOpenFilters}
        />
      </div>
      <fieldset className={styles.colors} aria-label={texts.collection.colors}>
        <Chip selected={!hasColor} onClick={() => onFilter(withoutColors)}>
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
    </div>
  )
}
