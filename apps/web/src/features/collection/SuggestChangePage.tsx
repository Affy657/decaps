import { BeerGate } from './BeerGate'
import { SuggestChange } from './SuggestChange'

export function SuggestChangePage() {
  return (
    <BeerGate>
      {(beer) => (
        <main>
          <SuggestChange beer={beer} />
        </main>
      )}
    </BeerGate>
  )
}
