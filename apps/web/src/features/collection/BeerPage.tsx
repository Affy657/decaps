import { useParams } from 'react-router'
import { ApiError } from '@/shared/api/errors'
import { problemOf } from '@/shared/api/problem'
import { BeerDetails } from './BeerDetails'
import { BeerGate } from './BeerGate'
import { BeerOutage, LeftCatalog } from './BeerMessages'
import { LoadingBeer } from './LoadingBeer'
import { UnownedBeer } from './UnownedBeer'
import { useBeer } from './useBeer'

const NOT_FOUND = 404

function BeerOfFriends() {
  const { beerId = '' } = useParams()
  const { data: beer, error, isPaused, refetch } = useBeer(beerId)
  if (beer !== undefined) return <UnownedBeer beer={beer} />
  const problem = problemOf(error, isPaused)
  if (problem === null) return <LoadingBeer />
  const hasLeft = error instanceof ApiError && error.status === NOT_FOUND
  return hasLeft ? <LeftCatalog /> : <BeerOutage problem={problem} onRetry={() => void refetch()} />
}

export function BeerPage() {
  return (
    <BeerGate unowned={<BeerOfFriends />}>
      {(beer) => <BeerDetails key={beer.id} beer={beer} />}
    </BeerGate>
  )
}
