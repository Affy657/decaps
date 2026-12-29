import { clsx } from 'clsx'
import { centerIn } from '@/shared/centerIn'
import { Chip } from '@/shared/components/Chip/Chip'
import { GhostChip } from '@/shared/components/Chip/GhostChip'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FormatChoice.module.css'
import { formatName } from './formatName'
import type { FormatPlace } from './formatPlaces'

type FormatChoiceProps = {
  readonly title: string
  readonly places: readonly FormatPlace[]
  readonly chosen: BeerFormat
  readonly onChoose: (format: BeerFormat) => void
}

type DrawnFormatProps = {
  readonly format: BeerFormat
  readonly isMissing?: boolean
}

function DrawnFormat({ format, isMissing = false }: DrawnFormatProps) {
  const { beer } = useTexts()
  return (
    <>
      <span className={clsx(styles.drawing, isMissing && styles.missing)}>
        <FormatIcon format={format} />
      </span>
      {beer.volume(volumeOf(format))}
    </>
  )
}

function showChosen(row: HTMLElement | null) {
  const chosen = row?.querySelector('[aria-pressed=true]')
  if (row && chosen) centerIn(row, chosen)
}

export function FormatChoice({ title, places, chosen, onChoose }: FormatChoiceProps) {
  const texts = useTexts()
  return (
    <fieldset ref={showChosen} className={styles.choice} aria-label={title}>
      {places.map(({ format, isOwned }) =>
        isOwned ? (
          <Chip
            key={format}
            selected={format === chosen}
            ariaLabel={formatName(format, texts)}
            onClick={() => onChoose(format)}
          >
            <DrawnFormat format={format} />
          </Chip>
        ) : (
          <GhostChip key={format} ariaLabel={texts.series.missing(formatName(format, texts))}>
            <DrawnFormat format={format} isMissing />
          </GhostChip>
        ),
      )}
    </fieldset>
  )
}
