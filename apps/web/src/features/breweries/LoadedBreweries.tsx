import { useMemo, type ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import type { MappedBrewery } from '@/shared/api/client'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import { findBreweries, type FoundBrewery } from './foundBreweries'
import { useMappedBreweries } from './useMappedBreweries'

type LoadedBreweriesProps = {
  readonly children: (breweries: readonly FoundBrewery[]) => ReactNode
}

type FoundAmongProps = LoadedBreweriesProps & {
  readonly breweries: readonly MappedBrewery[]
  readonly collection: readonly CollectedBeer[]
}

function FoundAmong({ breweries, collection, children }: FoundAmongProps) {
  return children(useMemo(() => findBreweries(breweries, collection), [breweries, collection]))
}

export function LoadedBreweries({ children }: LoadedBreweriesProps) {
  const { common } = useTexts()
  const collection = useCollectionQuery()
  const loading = <Spinner size="lg" ariaLabel={common.loading} />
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
