import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { isMissing } from '@/shared/api/errors'
import { problemOf } from '@/shared/api/problem'
import { MemoryNotice } from '@/shared/page/MemoryNotice'
import { BeerDetails } from './BeerDetails'
import { BeerGate } from './BeerGate'
import { BeerOutage, LeftCatalog } from './BeerMessages'
import { LoadingBeer } from './LoadingBeer'
import { UnownedBeer } from './UnownedBeer'
import { useBeer } from './useBeer'

function BeerOfFriends() {
  const { beerId = '' } = useParams()
  const query = useBeer(beerId)
  const { data: beer, error, isPaused, refetch } = query
  if (beer !== undefined && !isMissing(error)) {
    return <UnownedBeer beer={beer} notice={<MemoryNotice query={query} />} />
  }
  const problem = problemOf(error, isPaused)
  if (problem === null) return <LoadingBeer />
  return isMissing(error) ? (
    <LeftCatalog />
  ) : (
    <BeerOutage problem={problem} onRetry={() => void refetch()} />
  )
}

export function BeerPage({ withFirstBeer }: { readonly withFirstBeer?: ReactNode }) {
  return (
    <BeerGate unowned={<BeerOfFriends />}>
      {(beer) => <BeerDetails key={beer.id} beer={beer} withFirstBeer={withFirstBeer} />}
    </BeerGate>
  )
}
