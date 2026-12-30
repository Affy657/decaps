import { NamedPicture } from './NamedPicture'
import { RatedFrame, type RatedFrameProps } from './RatedFrame'

type BeerTileProps = RatedFrameProps & {
  readonly opens?: string
}

export function BeerTile({ opens, ...frame }: BeerTileProps) {
  return (
    <NamedPicture name={frame.beer.name} opens={opens}>
      <RatedFrame {...frame} />
    </NamedPicture>
  )
}
