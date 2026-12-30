import type { ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import type { Series } from '@/shared/api/client'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import { useSeries } from './useSeries'

export type LoadedSeriesProps = {
  readonly children: (series: readonly Series[], collection: readonly CollectedBeer[]) => ReactNode
}

export function LoadedSeries({ children }: LoadedSeriesProps) {
  const { common } = useTexts()
  const loading = <Spinner size="lg" ariaLabel={common.loading} />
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
