import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { FORMAT_KINDS, volumeOf } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { FormatCount } from './collectionStatistics'
import styles from './MyFormats.module.css'
import { SectionHeading } from './SectionHeading'

export function MyFormats({ formats }: { readonly formats: readonly FormatCount[] }) {
  const { beer, collection } = useTexts()
  const title = collection.formats(formats.reduce((total, { count }) => total + count, 0))
  return (
    <section>
      <SectionHeading title={title} />
      <ul className={styles.formats} aria-label={title}>
        {formats.map(({ format, count }) => (
          <li key={format} className={styles.format}>
            <span className={styles.icon}>
              <FormatIcon format={format} />
            </span>
            <strong>{beer.volume(volumeOf(format))}</strong>{' '}
            <span className={styles.kind}>{beer.formatKinds[FORMAT_KINDS[format]]}</span>{' '}
            <span className={styles.count}>
              <Cap>{count}</Cap>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
