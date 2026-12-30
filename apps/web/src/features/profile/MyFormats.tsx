import { Link } from 'react-router'
import { filteredCollectionPath } from '@/features/collection/collectionView'
import { Cap } from '@/shared/components/Cap/Cap'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { FORMAT_KINDS, volumeOf } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { FormatCount } from './collectionStatistics'
import styles from './MyFormats.module.css'

type MyFormatsProps = {
  readonly title: string
  readonly formats: readonly FormatCount[]
}

export function MyFormats({ title, formats }: MyFormatsProps) {
  const { beer } = useTexts()
  return (
    <ul className={styles.formats} aria-label={title}>
      {formats.map(({ format, count }) => (
        <li key={format}>
          <Link className={styles.format} to={filteredCollectionPath(format)}>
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
