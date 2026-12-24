import { BrandCap } from '@/features/beers/BrandCap'
import type { WholeEntry } from '@/shared/api/client'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'

export type PicturedBeer = Pick<WholeEntry, 'color' | 'catalogPhoto'>

export function EntryFrame({ beer }: { readonly beer: PicturedBeer }) {
  return (
    <CrimpedFrame
      shape="portrait"
      photo={beer.catalogPhoto?.small}
      beerColor={beer.color ?? undefined}
      cutOut
      fallback={<BrandCap />}
    />
  )
}
