import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerFormat } from '@/shared/domain/format'
import { cutOutOf, ownPhotoOf, type PicturedBeer } from './beerPhotos'
import { BeerSilhouette } from './BeerSilhouette'
import { BrandCap } from './BrandCap'
import { OutlinedFrame } from './OutlinedFrame'

export type BeerFrameProps = {
  readonly beer: PicturedBeer
  readonly format: BeerFormat | null
  readonly formatCount?: number | undefined
}

export function BeerFrame({ beer, format, formatCount = 1 }: BeerFrameProps) {
  if (beer.isToFind === true) return <OutlinedFrame format={format} isToFind />
  const framesBehind = formatCount - 1
  const fallback =
    format === null ? (
      <BrandCap />
    ) : (
      <BeerSilhouette name={beer.name} color={beer.color} format={format} />
    )
  const cutOut = cutOutOf(beer, format, 'small')
  const ownPhoto = ownPhotoOf(beer, format)
  if (cutOut === undefined && ownPhoto !== undefined) {
    return (
      <CrimpedFrame
        shape="portrait"
        photo={ownPhoto}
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
