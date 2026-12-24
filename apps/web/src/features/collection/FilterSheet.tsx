import { Button } from '@/shared/components/Button/Button'
import { Chip } from '@/shared/components/Chip/Chip'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import { BEER_SIZES, CONTAINER_KINDS } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import {
  OPINION_FILTERS,
  STRENGTH_FILTERS,
  toggleFilter,
  type CollectionFilter,
  type FilterChange,
} from './collectionFilters'
import styles from './FilterSheet.module.css'

type FilterGroupProps<Filter extends CollectionFilter> = {
  readonly title: string
  readonly options: readonly Filter[]
  readonly names: Record<Filter, string>
  readonly filters: readonly CollectionFilter[]
  readonly onFilter: (change: FilterChange) => void
}

const isColor = (filter: CollectionFilter): filter is BeerColor =>
  BEER_COLORS.some((color) => color === filter)

function FilterGroup<Filter extends CollectionFilter>({
  title,
  options,
  names,
  filters,
  onFilter,
}: FilterGroupProps<Filter>) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{title}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <Chip
            key={option}
            selected={filters.includes(option)}
            {...(isColor(option) && { beerColor: option })}
            onClick={() => onFilter((current) => toggleFilter(current, option))}
          >
            {names[option]}
          </Chip>
        ))}
      </div>
    </fieldset>
  )
}

type FilterSheetProps = {
  readonly open: boolean
  readonly filters: readonly CollectionFilter[]
  readonly resultCount: number
  readonly onFilter: (change: FilterChange) => void
  readonly onClose: () => void
}

export function FilterSheet({ open, filters, resultCount, onFilter, onClose }: FilterSheetProps) {
  const texts = useTexts()
  const { filterGroups, colorGroups, sizes, opinions, strengths, clear, show } = texts.collection
  const shared = { filters, onFilter }
  return (
    <Sheet
      open={open}
      title={texts.collection.filter}
      closeLabel={texts.common.close}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={styles.clear} onClick={() => onFilter(() => [])}>
            {clear}
          </button>
          <Button fullWidth onClick={onClose}>
            {show(resultCount)}
          </Button>
        </>
      }
    >
      <div className={styles.groups}>
        <FilterGroup
          title={filterGroups.color}
          options={BEER_COLORS}
          names={colorGroups}
          {...shared}
        />
        <FilterGroup
          title={filterGroups.container}
          options={CONTAINER_KINDS}
          names={texts.beer.containerKinds}
          {...shared}
        />
        <FilterGroup title={filterGroups.size} options={BEER_SIZES} names={sizes} {...shared} />
        <FilterGroup
          title={filterGroups.opinion}
          options={OPINION_FILTERS}
          names={opinions}
          {...shared}
        />
        <FilterGroup
          title={filterGroups.strength}
          options={STRENGTH_FILTERS}
          names={strengths}
          {...shared}
        />
      </div>
    </Sheet>
  )
}
