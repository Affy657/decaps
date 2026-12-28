import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { cutOutOf, type PicturedBeer } from './beerPhotos'
import { BeerSilhouette } from './BeerSilhouette'

export type BeerFrameProps = {
  readonly beer: PicturedBeer & { readonly color: BeerColor | null }
  readonly format: BeerFormat
  readonly formatCount?: number | undefined
}

export function BeerFrame({ beer, format, formatCount = 1 }: BeerFrameProps) {
  const framesBehind = formatCount - 1
  const cutOut = cutOutOf(beer, format, 'small')
  if (cutOut === undefined && typeof beer.photo === 'string') {
    return (
      <CrimpedFrame
        shape="portrait"
        photo={beer.photo}
        beerColor={beer.color ?? undefined}
        framesBehind={framesBehind}
        fallback={<BeerSilhouette name={beer.name} format={format} />}
      />
    )
  }
  return (
    <CrimpedFrame
      shape="portrait"
      photo={cutOut}
      cutOut
      beerColor={beer.color ?? undefined}
      framesBehind={framesBehind}
      fallback={<BeerSilhouette name={beer.name} format={format} />}
    />
  )
}
