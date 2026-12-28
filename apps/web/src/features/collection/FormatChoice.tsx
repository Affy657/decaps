import { Chip } from '@/shared/components/Chip/Chip'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FormatChoice.module.css'
import { formatName } from './formatName'
import type { ShownFormat } from './shownFormats'

type FormatChoiceProps = {
  readonly title: string
  readonly formats: readonly ShownFormat[]
  readonly chosen: BeerFormat
  readonly onChoose: (format: BeerFormat) => void
}

export function FormatChoice({ title, formats, chosen, onChoose }: FormatChoiceProps) {
  const texts = useTexts()
  return (
    <fieldset className={styles.choice} aria-label={title}>
      {formats.map(({ format }) => (
        <Chip
          key={format}
          selected={format === chosen}
          ariaLabel={formatName(format, texts)}
          onClick={() => onChoose(format)}
        >
          <span className={styles.drawing}>
            <FormatIcon format={format} />
          </span>
          {texts.beer.volume(volumeOf(format))}
        </Chip>
      ))}
    </fieldset>
  )
}
