import { clsx } from 'clsx'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import surfaceStyles from '@/styles/surface.module.css'
import styles from './FormatTag.module.css'

export function FormatTag({ format }: { readonly format: BeerFormat }) {
  const texts = useTexts()
  return (
    <div className={clsx(surfaceStyles.raised, styles.tag)}>
      <p className={styles.volume}>{texts.beer.volume(volumeOf(format))}</p>
      <p>{texts.beer.formatKinds[FORMAT_KINDS[format]]}</p>
    </div>
  )
}
