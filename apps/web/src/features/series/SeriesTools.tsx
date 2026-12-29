import { ArrowDownUp } from 'lucide-react'
import chipStyles from '@/features/collection/Chips.module.css'
import { SearchableTools } from '@/features/collection/SearchableTools'
import { centerIn } from '@/shared/centerIn'
import { Chip } from '@/shared/components/Chip/Chip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { countByCategory, type CrateCategory } from './arrangedCrates'
import type { ShownCrate } from './crates'
import styles from './SeriesTools.module.css'

type SeriesToolsProps = {
  readonly crates: readonly ShownCrate[]
  readonly category: CrateCategory | null
  readonly search: string | null
  readonly onCategory: (category: CrateCategory | null) => void
  readonly onSearch: (text: string | null) => void
  readonly onOpenOrders: () => void
}

function showChosen(chips: HTMLElement | null) {
  const row = chips?.parentElement
  const chosen = chips?.querySelector('[aria-pressed=true]:not(:first-child)')
  if (!row || !chosen) return
  centerIn(row, chosen)
}

export function SeriesTools(props: SeriesToolsProps) {
  const { crates, category, search, onCategory, onSearch, onOpenOrders } = props
  const { series: texts } = useTexts()
  const seriesCount = crates.filter((one) => one.category !== 'formats').length
  return (
    <div className={styles.tools}>
      <SearchableTools
        label={category === 'formats' ? texts.searchBeer : texts.search}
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
            {texts.all(seriesCount)}
          </Chip>
          {countByCategory(crates).map((counted) => {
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
