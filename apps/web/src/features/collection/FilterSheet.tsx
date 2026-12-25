import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { BEER_COLORS } from '@/shared/domain/beer'
import { centilitersIn, CONTAINER_KINDS } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { ChipGroup } from './ChipGroup'
import type { CollectedBeer } from './collectedBeer'
import {
  formatsAmong,
  OPINIONS_SEEN_OF,
  sizesIn,
  STRENGTH_FILTERS,
  stylesIn,
  toggleFilter,
  UNIT_FILTERS,
  type BeerOwner,
  type CollectionFilter,
  type FilterChange,
} from './collectionFilters'
import styles from './FilterSheet.module.css'
import { formatName } from './formatName'

type FilterGroupProps<Filter extends CollectionFilter> = {
  readonly title: string
  readonly options: readonly Filter[]
  readonly names: Record<Filter, string>
  readonly filters: readonly CollectionFilter[]
  readonly onFilter: (change: FilterChange) => void
}

function FilterGroup<Filter extends CollectionFilter>({
  title,
  options,
  names,
  filters,
  onFilter,
}: FilterGroupProps<Filter>) {
  return (
    <ChipGroup
      title={title}
      options={options}
      nameOf={(option) => names[option]}
      isSelected={(option) => filters.includes(option)}
      onPress={(option) => onFilter((current) => toggleFilter(current, option))}
    />
  )
}

type FilterSheetProps = {
  readonly open: boolean
  readonly beers: readonly CollectedBeer[]
  readonly owner: BeerOwner
  readonly filters: readonly CollectionFilter[]
  readonly resultCount: number
  readonly onFilter: (change: FilterChange) => void
  readonly onClose: () => void
}

export function FilterSheet({
  open,
  beers,
  owner,
  filters,
  resultCount,
  onFilter,
  onClose,
}: FilterSheetProps) {
  const texts = useTexts()
  const { filterGroups, colorGroups, opinions, strengths, units, clear, show } = texts.collection
  const shared = { filters, onFilter }
  const styleOptions = stylesIn(beers, filters)
  const sizeOptions = sizesIn(beers, filters)
  const chosenFormats = formatsAmong(filters)
  return (
    <Sheet
      open={open}
      title={texts.collection.filter}
      closeLabel={texts.common.close}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={() => onFilter(() => [])}>
            {clear}
          </Button>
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
        {styleOptions.length > 0 && (
          <FilterGroup
            title={filterGroups.style}
            options={styleOptions}
            names={texts.beer.styles}
            {...shared}
          />
        )}
        {chosenFormats.length > 0 && (
          <ChipGroup
            title={filterGroups.format}
            options={chosenFormats}
            nameOf={(format) => formatName(format, texts)}
            isSelected={() => true}
            onPress={(format) => onFilter((current) => toggleFilter(current, format))}
          />
        )}
        <FilterGroup
          title={filterGroups.container}
          options={CONTAINER_KINDS}
          names={texts.beer.containerKinds}
          {...shared}
        />
        {sizeOptions.length > 0 && (
          <ChipGroup
            title={filterGroups.size}
            options={sizeOptions}
            nameOf={(size) => texts.beer.volume(centilitersIn(size))}
            isSelected={(size) => filters.includes(size)}
            onPress={(size) => onFilter((current) => toggleFilter(current, size))}
          />
        )}
        <FilterGroup
          title={filterGroups.opinions[owner]}
          options={OPINIONS_SEEN_OF[owner]}
          names={opinions}
          {...shared}
        />
        <FilterGroup
          title={filterGroups.strength}
          options={STRENGTH_FILTERS}
          names={strengths}
          {...shared}
        />
        <FilterGroup title={filterGroups.units} options={UNIT_FILTERS} names={units} {...shared} />
      </div>
    </Sheet>
  )
}
