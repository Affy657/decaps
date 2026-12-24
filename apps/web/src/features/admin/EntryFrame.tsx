import { BrandCap } from '@/features/beers/BrandCap'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerColor } from '@/shared/domain/beer'

export function EntryFrame({ color }: { readonly color: BeerColor | null }) {
  return (
    <CrimpedFrame shape="portrait" beerColor={color ?? undefined}>
      <BrandCap />
    </CrimpedFrame>
  )
}
