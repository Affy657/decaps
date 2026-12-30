import { CatalogFrame, type CatalogFrameProps } from './CatalogFrame'
import { NamedPicture } from './NamedPicture'
import styles from './RatedFrame.module.css'

type WishTileProps = {
  readonly beer: CatalogFrameProps['beer'] & {
    readonly id: string
    readonly format: CatalogFrameProps['format']
  }
}

export function WishTile({ beer }: WishTileProps) {
  return (
    <NamedPicture name={beer.name} opens={beer.id}>
      <span className={styles.picture}>
        <CatalogFrame beer={beer} format={beer.format} />
      </span>
    </NamedPicture>
  )
}
