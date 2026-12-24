import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { photoOf } from './beerPhotos'
import { BrandCap } from './BrandCap'

type BeerFrameProps = {
  readonly name: string
  readonly color: BeerColor | null
  readonly format: BeerFormat
}

export function BeerFrame({ name, color, format }: BeerFrameProps) {
  const photo = photoOf({ name, format })
  return (
    <CrimpedFrame shape="portrait" photo={photo} {...(color !== null && { beerColor: color })}>
      {photo === undefined && <BrandCap />}
    </CrimpedFrame>
  )
}
