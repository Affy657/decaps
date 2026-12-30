import type { ReactElement, ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import type { Series } from '@/shared/api/client'
import { useSeries } from './useSeries'

export type LoadedSeriesProps = {
  readonly loading: ReactElement
  readonly children: (series: readonly Series[], collection: readonly CollectedBeer[]) => ReactNode
}

export function LoadedSeries({ loading, children }: LoadedSeriesProps) {
  const collection = useCollectionQuery()
  return (
    <Loaded query={useSeries()} loading={loading}>
      {(series) => (
        <Loaded query={collection} loading={loading}>
          {({ beers }) => children(series, beers)}
        </Loaded>
      )}
    </Loaded>
  )
}
