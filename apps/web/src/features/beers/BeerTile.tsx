import styles from './BeerTile.module.css'
import { OpenedBeer } from './OpenedBeer'
import { RatedFrame, type RatedFrameProps } from './RatedFrame'

type BeerTileProps = RatedFrameProps & {
  readonly opens?: string
}

export function BeerTile({ opens, ...frame }: BeerTileProps) {
  return (
    <span aria-hidden="true">
      <OpenedBeer beer={opens}>
        <RatedFrame {...frame} />
      </OpenedBeer>
      <span className={styles.name}>{frame.beer.name}</span>
    </span>
  )
}
