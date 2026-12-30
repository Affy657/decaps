import { useMemo, type ReactElement, type ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import type { MappedBrewery } from '@/shared/api/client'
import { findBreweries, type FoundBrewery } from './foundBreweries'
import { useMappedBreweries } from './useMappedBreweries'

type LoadedBreweriesProps = {
  readonly loading: ReactElement
  readonly children: (breweries: readonly FoundBrewery[]) => ReactNode
}

type FoundAmongProps = Pick<LoadedBreweriesProps, 'children'> & {
  readonly breweries: readonly MappedBrewery[]
  readonly collection: readonly CollectedBeer[]
}

function FoundAmong({ breweries, collection, children }: FoundAmongProps) {
  return children(useMemo(() => findBreweries(breweries, collection), [breweries, collection]))
}

export function LoadedBreweries({ loading, children }: LoadedBreweriesProps) {
  const collection = useCollectionQuery()
  return (
    <Loaded query={useMappedBreweries()} loading={loading}>
      {(breweries) => (
        <Loaded query={collection} loading={loading}>
          {({ beers }) => (
            <FoundAmong breweries={breweries} collection={beers}>
              {children}
            </FoundAmong>
          )}
        </Loaded>
      )}
    </Loaded>
  )
}
