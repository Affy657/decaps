import { useQueryClient } from '@tanstack/react-query'
import { ChevronRight, Package, PackageCheck } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Collection } from '@/features/collection/collectedBeer'
import { COLLECTION_KEY } from '@/features/collection/collectionCache'
import type { Series } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { seriesPath } from '@/shared/paths'
import styles from './AdvancedSeries.module.css'
import { AlbumFull } from './AlbumFull'
import { advancedBy, type Advance } from './filledSeries'
import { SERIES_KEY } from './useSeries'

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

function useAdvancedSeries(beerId: string): readonly Advance[] {
  const queryClient = useQueryClient()
  return useMemo(() => {
    const series = queryClient.getQueryData<readonly Series[]>(SERIES_KEY) ?? []
    const collection = queryClient.getQueryData<Collection>(COLLECTION_KEY)
    if (collection === undefined) return []
    return advancedBy(beerId, series, collection.beers).slice(0, MOST_SHOWN)
  }, [beerId, queryClient])
}

type AdvancedSeriesProps = {
  readonly beerId: string
  readonly isOwned: boolean
}

export function AdvancedSeries({ beerId, isOwned }: AdvancedSeriesProps) {
  const { series: texts } = useTexts()
  const advanced = useAdvancedSeries(beerId)
  if (advanced.length === 0) return null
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
