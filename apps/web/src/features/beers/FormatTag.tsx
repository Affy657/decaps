import { FORMAT_KINDS, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FormatTag.module.css'

type FormatTagProps = {
  readonly format: BeerFormat | null
  readonly volumeCentiliters: number | null
}

export function FormatTag({ format, volumeCentiliters }: FormatTagProps) {
  const texts = useTexts()
  if (format === null && volumeCentiliters === null) return null
  return (
    <div className={styles.tag}>
      {volumeCentiliters !== null && (
        <p className={styles.volume}>{texts.beer.volume(volumeCentiliters)}</p>
      )}
      {format !== null && <p>{texts.beer.formatKinds[FORMAT_KINDS[format]]}</p>}
    </div>
  )
}
