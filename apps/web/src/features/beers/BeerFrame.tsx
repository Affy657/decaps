import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { cutOutOf, type PicturedBeer } from './beerPhotos'
import { BeerSilhouette } from './BeerSilhouette'
import { BrandCap } from './BrandCap'

export type BeerFrameProps = {
  readonly beer: PicturedBeer & { readonly color: BeerColor | null }
  readonly format: BeerFormat | null
  readonly formatCount?: number | undefined
}

export function BeerFrame({ beer, format, formatCount = 1 }: BeerFrameProps) {
  const framesBehind = formatCount - 1
  const fallback =
    format === null ? <BrandCap /> : <BeerSilhouette name={beer.name} format={format} />
  const cutOut = cutOutOf(beer, format, 'small')
  if (cutOut === undefined && typeof beer.photo === 'string') {
    return (
      <CrimpedFrame
        shape="portrait"
        photo={beer.photo}
        beerColor={beer.color ?? undefined}
        framesBehind={framesBehind}
        fallback={fallback}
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
      fallback={fallback}
    />
  )
}
