import { BeerGate } from '@/features/collection/BeerGate'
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
