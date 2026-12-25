import { useReducer } from 'react'
import { Navigate, useParams } from 'react-router'
import { beerPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { BeerGate } from './BeerGate'
import type { CollectedBeer } from './collectedBeer'
import { RightFormat } from './RightFormat'

function Correction({ beer }: { readonly beer: CollectedBeer }) {
  const { format } = useParams()
  const page = beerPath(beer.id)
  const goBack = useGoBack(page)
  const [wrong] = useReducer(
    (opened) => opened,
    beer.formats.find((owned) => owned.format === format),
  )
  if (!wrong?.correctableCode) return <Navigate to={page} replace />
  return (
    <main>
      <RightFormat
        code={wrong.correctableCode}
        beerName={beer.name}
        format={wrong.format}
        onCorrected={goBack}
        onBack={goBack}
      />
    </main>
  )
}

export function RightFormatPage() {
  return <BeerGate>{(beer) => <Correction beer={beer} />}</BeerGate>
}
