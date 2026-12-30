import { BeerFrame, type BeerFrameProps } from './BeerFrame'
import { OutlinedFrame } from './OutlinedFrame'

export type CatalogFrameProps = Pick<BeerFrameProps, 'beer' | 'format'>

export function CatalogFrame({ beer, format }: CatalogFrameProps) {
  return beer.isToFind === true ? (
    <OutlinedFrame format={format} isToFind />
  ) : (
    <BeerFrame beer={beer} format={format} />
  )
}
