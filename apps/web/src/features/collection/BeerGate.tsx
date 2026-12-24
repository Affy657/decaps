import type { ReactElement } from 'react'
import { useParams } from 'react-router'
import { BeerOutage, LeftCatalog } from './BeerMessages'
import { LoadingBeer } from './LoadingBeer'
import type { CollectedBeer } from './collectedBeer'
import { useCollection } from './useCollection'

type BeerGateProps = {
  readonly unowned?: ReactElement
  readonly children: (beer: CollectedBeer) => ReactElement
}

export function BeerGate({ unowned, children }: BeerGateProps) {
  const { beerId } = useParams()
  const { collection, problem, retry } = useCollection()
  if (collection === undefined) {
    return problem === null ? <LoadingBeer /> : <BeerOutage problem={problem} onRetry={retry} />
  }
  const beer = collection.beers.find(({ id }) => id === beerId)
  return beer === undefined ? (unowned ?? <LeftCatalog />) : children(beer)
}
