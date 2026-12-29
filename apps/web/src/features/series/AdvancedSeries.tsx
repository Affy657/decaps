import { ChevronRight, Package, PackageCheck } from 'lucide-react'
import { Link } from 'react-router'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import type { Series } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { seriesPath } from '@/shared/paths'
import styles from './AdvancedSeries.module.css'
import { advancedBy, holding, type FilledSeries } from './filledSeries'
import { useSeries } from './useSeries'

const MOST_SHOWN = 3

function Advance({ series }: { readonly series: FilledSeries }) {
  const { series: texts, story } = useTexts()
  const { id, title, found, places, isComplete } = series
  const Icon = isComplete ? PackageCheck : Package
  return (
    <Link className={styles.link} to={seriesPath(id)}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.title}>{story.tell(title)}</span>{' '}
      <strong className={styles.count}>
        {isComplete ? texts.full : texts.outOf(found, places.length)}
      </strong>
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </Link>
  )
}

type AdvancesProps = {
  readonly beer: CollectedBeer
  readonly series: readonly Series[]
}

function Advances({ beer, series }: AdvancesProps) {
  const { series: texts } = useTexts()
  const { data: collection } = useCollectionQuery()
  if (collection === undefined) return null
  return (
    <Card className={styles.card}>
      <ul className={styles.list} aria-label={texts.advanced}>
        {advancedBy(beer, series, collection.beers)
          .slice(0, MOST_SHOWN)
          .map((one) => (
            <li key={one.id}>
              <Advance series={one} />
            </li>
          ))}
      </ul>
    </Card>
  )
}

export function AdvancedSeries({ beer }: { readonly beer: CollectedBeer }) {
  const { data: series = [] } = useSeries()
  const withBeer = holding(beer, series)
  return withBeer.length > 0 && <Advances beer={beer} series={withBeer} />
}
