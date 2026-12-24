import { containerOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FormatTag.module.css'

type FormatTagProps = {
  readonly format: BeerFormat
  readonly volumeCentiliters: number | null
}

export function FormatTag({ format, volumeCentiliters }: FormatTagProps) {
  const texts = useTexts()
  return (
    <div className={styles.tag}>
      {volumeCentiliters !== null && (
        <p className={styles.volume}>{texts.beer.volume(volumeCentiliters)}</p>
      )}
      <p>{texts.beer.containerKinds[containerOf(format)]}</p>
    </div>
  )
}
