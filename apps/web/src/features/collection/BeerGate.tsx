import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { BeerOutage, LeftCatalog, WaitingBeer } from './BeerMessages'
import type { CollectedBeer } from './collectedBeer'
import { useCollection } from './useCollection'

type BeerGateProps = {
  readonly unowned?: (id: string) => ReactNode
  readonly children: (beer: CollectedBeer) => ReactNode
}

export function BeerGate({ unowned = () => <LeftCatalog />, children }: BeerGateProps) {
  const { beerId = '' } = useParams()
  const { collection, problem, retry } = useCollection()
  if (collection === undefined) {
    return problem === null ? <WaitingBeer /> : <BeerOutage problem={problem} onRetry={retry} />
  }
  const beer = collection.beers.find(({ id }) => id === beerId)
  return <>{beer === undefined ? unowned(beerId) : children(beer)}</>
}
