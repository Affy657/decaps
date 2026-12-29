import { ArrowDownUp } from 'lucide-react'
import chipStyles from '@/features/collection/Chips.module.css'
import { SearchableTools } from '@/features/collection/SearchableTools'
import type { SeriesCategory } from '@/shared/api/client'
import { Chip } from '@/shared/components/Chip/Chip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { countByCategory } from './arrangedSeries'
import type { FilledSeries } from './filledSeries'
import styles from './SeriesTools.module.css'

type SeriesToolsProps = {
  readonly series: readonly FilledSeries[]
  readonly category: SeriesCategory | null
  readonly search: string | null
  readonly onCategory: (category: SeriesCategory | null) => void
  readonly onSearch: (text: string | null) => void
  readonly onOpenOrders: () => void
}

function showChosen(chips: HTMLElement | null) {
  const row = chips?.parentElement
  const chosen = chips?.querySelector('[aria-pressed=true]:not(:first-child)')
  if (!row || !chosen) return
  const { left, width } = chosen.getBoundingClientRect()
  row.scrollLeft += left - row.getBoundingClientRect().left + (width - row.clientWidth) / 2
}

export function SeriesTools(props: SeriesToolsProps) {
  const { series, category, search, onCategory, onSearch, onOpenOrders } = props
  const { series: texts } = useTexts()
  return (
    <div className={styles.tools}>
      <SearchableTools
        label={texts.search}
        search={search}
        onSearch={onSearch}
        buttons={
          <IconButton
            icon={ArrowDownUp}
            ariaLabel={texts.sort}
            variant="raised"
            onClick={onOpenOrders}
          />
        }
      >
        <fieldset ref={showChosen} className={chipStyles.chips} aria-label={texts.categories}>
          <Chip selected={category === null} onClick={() => onCategory(null)}>
            {texts.all(series.length)}
          </Chip>
          {countByCategory(series).map((counted) => {
            const isChosen = counted.category === category
            return (
              <Chip
                key={counted.category}
                selected={isChosen}
                onClick={() => onCategory(isChosen ? null : counted.category)}
              >
                {`${texts.categoryNames[counted.category]} ${counted.count}`}
              </Chip>
            )
          })}
        </fieldset>
      </SearchableTools>
    </div>
  )
}
