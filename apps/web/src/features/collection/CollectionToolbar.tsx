import { ArrowDownUp, Funnel, Search } from 'lucide-react'
import { useState } from 'react'
import { Chip } from '@/shared/components/Chip/Chip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { isBeerColor } from '@/shared/domain/beer'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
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

type CollectionToolbarProps = {
  readonly beers: readonly CollectedBeer[]
  readonly filters: readonly CollectionFilter[]
  readonly search: string | null
  readonly onFilter: (change: FilterChange) => void
  readonly onSearch: (text: string | null) => void
  readonly onOpenArrange: () => void
  readonly onOpenFilters: () => void
}

export function CollectionToolbar({
  beers,
  filters,
  search,
  onFilter,
  onSearch,
  onOpenArrange,
  onOpenFilters,
}: CollectionToolbarProps) {
  const texts = useTexts()
  const [focused, setFocused] = useState<'field' | 'button' | null>(null)
  const colorless = withoutColors(filters)
  const countable = filterBeers(beers, colorless)
  const hasColor = filters.some(isBeerColor)
  const chosenFormats = formatsAmong(filters)

  if (search === null && focused === 'field') setFocused(null)

  return (
    <div className={styles.toolbar}>
      <div className={styles.row}>
        <div className={styles.buttons}>
          {search === null && (
            <IconButton
              ref={focused === 'button' ? focusOnMount : undefined}
              icon={Search}
              ariaLabel={texts.collection.search}
              variant="raised"
              onClick={() => {
                setFocused('field')
                onSearch('')
              }}
            />
          )}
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
        {search === null ? (
          <>
            {chosenFormats.length > 0 && (
              <fieldset className={styles.chips} aria-label={texts.collection.filterGroups.format}>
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
            <fieldset className={styles.chips} aria-label={texts.collection.colors}>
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
          </>
        ) : (
          <div className={styles.search}>
            <SearchField
              focused={focused === 'field'}
              label={texts.collection.search}
              value={search}
              onChange={onSearch}
              close={{
                label: texts.collection.closeSearch,
                onClose: () => {
                  setFocused('button')
                  onSearch(null)
                },
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
