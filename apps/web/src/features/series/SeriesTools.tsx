import { ArrowDownUp } from 'lucide-react'
import chipStyles from '@/features/collection/Chips.module.css'
import { SearchButton } from '@/features/collection/SearchButton'
import { ToolRow } from '@/features/collection/ToolRow'
import { useSearchToggle } from '@/features/collection/useSearchToggle'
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
  const toggle = useSearchToggle(search, onSearch)
  const label = category === 'formats' ? texts.searchBeer : texts.search
  const seriesCount = crates.filter((one) => one.category !== 'formats').length
  return (
    <div className={styles.tools}>
      <ToolRow
        label={label}
        search={toggle}
        buttons={
          <>
            <SearchButton label={label} search={toggle} variant="raised" />
            <IconButton
              icon={ArrowDownUp}
              ariaLabel={texts.sort}
              variant="raised"
              onClick={onOpenOrders}
            />
          </>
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
      </ToolRow>
    </div>
  )
}
