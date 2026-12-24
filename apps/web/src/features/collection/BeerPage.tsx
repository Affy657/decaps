import { BeerDetails } from './BeerDetails'
import { BeerGate } from './BeerGate'

export function BeerPage() {
  return <BeerGate>{(beer) => <BeerDetails key={beer.id} beer={beer} />}</BeerGate>
}
