import { Link } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { FormatCount } from './collectionStatistics'
import styles from './OwnedFormats.module.css'

type OwnedFormatsProps = {
  readonly title: string
  readonly formats: readonly FormatCount[]
  readonly pathOf: (format: BeerFormat) => string
}

export function OwnedFormats({ title, formats, pathOf }: OwnedFormatsProps) {
  const { beer } = useTexts()
  return (
    <ul className={styles.formats} aria-label={title}>
      {formats.map(({ format, count }) => (
        <li key={format}>
          <Link className={styles.format} to={pathOf(format)}>
            <span className={styles.icon}>
              <FormatIcon format={format} />
            </span>
            <strong>{beer.volume(volumeOf(format))}</strong>{' '}
            <span className={styles.kind}>{beer.formatKinds[FORMAT_KINDS[format]]}</span>{' '}
            <span className={styles.count}>
              <Cap>{count}</Cap>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
