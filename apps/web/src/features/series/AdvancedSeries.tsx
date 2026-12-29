import { useQueryClient } from '@tanstack/react-query'
import { ChevronRight, Package, PackageCheck } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import type { CollectedBeer, Collection } from '@/features/collection/collectedBeer'
import { COLLECTION_KEY } from '@/features/collection/collectionCache'
import type { Series } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { seriesPath } from '@/shared/paths'
import styles from './AdvancedSeries.module.css'
import { advancedBy, type FilledSeries } from './filledSeries'
import { SERIES_KEY } from './useSeries'

const MOST_SHOWN = 3

function Advance({ series }: { readonly series: FilledSeries }) {
  const { series: texts, story } = useTexts()
  const { id, title, found, places, isComplete } = series
  const Icon = isComplete ? PackageCheck : Package
  return (
    <Link className={styles.link} to={seriesPath(id)}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.words}>
        <span className={styles.title}>{story.tell(title)}</span>{' '}
        <strong>{isComplete ? texts.full : texts.outOf(found, places.length)}</strong>
      </span>
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </Link>
  )
}

function useAdvancedSeries(beer: CollectedBeer): readonly FilledSeries[] {
  const queryClient = useQueryClient()
  return useMemo(() => {
    const series = queryClient.getQueryData<readonly Series[]>(SERIES_KEY) ?? []
    const collection = queryClient.getQueryData<Collection>(COLLECTION_KEY)
    if (collection === undefined) return []
    return advancedBy(beer, series, collection.beers).slice(0, MOST_SHOWN)
  }, [beer, queryClient])
}

export function AdvancedSeries({ beer }: { readonly beer: CollectedBeer }) {
  const { series: texts } = useTexts()
  const advanced = useAdvancedSeries(beer)
  if (advanced.length === 0) return null
  return (
    <Card className={styles.card}>
      <ul className={styles.list} aria-label={texts.advanced(advanced.length)}>
        {advanced.map((one) => (
          <li key={one.id}>
            <Advance series={one} />
          </li>
        ))}
      </ul>
    </Card>
  )
}
