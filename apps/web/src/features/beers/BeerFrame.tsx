import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { photoOf } from './beerPhotos'
import { BrandCap } from './BrandCap'

type BeerFrameProps = {
  readonly name: string
  readonly photo?: string | null
  readonly color: BeerColor | null
  readonly format: BeerFormat
}

export function BeerFrame({ name, photo = null, color, format }: BeerFrameProps) {
  const catalogPhoto = photoOf({ name, format })
  if (catalogPhoto === undefined && photo !== null) {
    return <CrimpedFrame shape="portrait" photo={photo} />
  }
  return (
    <CrimpedFrame shape="portrait" photo={catalogPhoto} beerColor={color ?? undefined}>
      {catalogPhoto === undefined && <BrandCap />}
    </CrimpedFrame>
  )
}
