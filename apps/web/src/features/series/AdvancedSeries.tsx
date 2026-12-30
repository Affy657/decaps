import { ChevronRight, Package, PackageCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useCollectionQuery } from '@/features/collection/useCollection'
import type { Series } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { seriesPath } from '@/shared/paths'
import styles from './AdvancedSeries.module.css'
import { AlbumFull } from './AlbumFull'
import { advancedBy, seriesWith, type Advance } from './filledSeries'
import { useSeries } from './useSeries'

const MOST_SHOWN = 3

function AdvanceWords({ title, found, total }: Advance) {
  const { series, story } = useTexts()
  const isComplete = found === total
  const Icon = isComplete ? PackageCheck : Package
  return (
    <>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.words}>
        <span className={styles.title}>{story.tell(title)}</span>{' '}
        {isComplete ? <AlbumFull /> : <strong>{series.outOf(found, total)}</strong>}
      </span>
    </>
  )
}

type RowProps = {
  readonly seriesId: string
  readonly isOwned: boolean
  readonly children: ReactNode
}

function Row({ seriesId, isOwned, children }: RowProps) {
  if (!isOwned) return <div className={styles.row}>{children}</div>
  return (
    <Link className={styles.row} to={seriesPath(seriesId)}>
      {children}
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </Link>
  )
}

type AdvancedSeriesProps = {
  readonly beerId: string
  readonly isOwned: boolean
}

type AdvancesProps = AdvancedSeriesProps & { readonly series: readonly Series[] }

function Advances({ beerId, isOwned, series }: AdvancesProps) {
  const { series: texts } = useTexts()
  const { data: collection } = useCollectionQuery()
  if (collection === undefined) return null
  const advanced = advancedBy(beerId, series, collection.beers).slice(0, MOST_SHOWN)
  return (
    <ul className={styles.list} aria-label={texts.advanced(advanced.length)}>
      {advanced.map((one) => (
        <li key={one.id}>
          <Row seriesId={one.id} isOwned={isOwned}>
            <AdvanceWords {...one} />
          </Row>
        </li>
      ))}
    </ul>
  )
}

export function AdvancedSeries({ beerId, isOwned }: AdvancedSeriesProps) {
  const { data: series = [] } = useSeries()
  const holding = seriesWith(beerId, series)
  return holding.length > 0 && <Advances beerId={beerId} isOwned={isOwned} series={holding} />
}
