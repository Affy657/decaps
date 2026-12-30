import { BrandCap } from './BrandCap'
import { OutlinedFrame } from './OutlinedFrame'
import type { WholeEntry } from '@/shared/api/client'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'

export type PicturedBeer = Pick<WholeEntry, 'color' | 'catalogPhoto'> & {
  readonly isToFind?: boolean
}

export function EntryFrame({ beer }: { readonly beer: PicturedBeer }) {
  if (beer.isToFind === true) return <OutlinedFrame format={null} isToFind look="strongGhost" />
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
