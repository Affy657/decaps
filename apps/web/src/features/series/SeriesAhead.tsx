import { useCollectionQuery } from '@/features/collection/useCollection'
import { useSeries } from './useSeries'

function CollectionAhead() {
  useCollectionQuery()
  return null
}

export function SeriesAhead() {
  const { data: series = [] } = useSeries()
  return series.length > 0 && <CollectionAhead />
}
