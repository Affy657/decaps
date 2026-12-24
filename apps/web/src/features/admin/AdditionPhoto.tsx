import { BrandCap } from '@/features/beers/BrandCap'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'

export function AdditionPhoto({ photo }: { readonly photo: string | null }) {
  return (
    <CrimpedFrame shape="portrait" photo={photo ?? undefined}>
      {photo === null && <BrandCap />}
    </CrimpedFrame>
  )
}
