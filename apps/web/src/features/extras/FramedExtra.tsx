import { BeerTile } from '@/features/beers/BeerTile'
import { RatingCap } from '@/features/beers/RatingCap'
import { BeerLine } from '@/features/collection/BeerLine'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { CollectionLayout } from '@/features/collection/collectionView'
import { Heart } from '@/features/collection/Heart'
import styles from './FramedExtra.module.css'

type FramedExtraProps = {
  readonly shelved: CollectedBeer
  readonly layout: CollectionLayout
}

export function FramedExtra({ shelved, layout }: FramedExtraProps) {
  const { formats, liked, rating } = shelved
  const [{ format }] = formats
  if (layout === 'list') {
    return (
      <BeerLine beer={shelved} format={format}>
        {liked && <Heart />}
        {rating !== null && <RatingCap rating={rating} place="row" />}
      </BeerLine>
    )
  }
  return (
    <BeerTile beer={shelved} format={format} rating={rating}>
      {liked && (
        <span className={styles.heart}>
          <Heart />
        </span>
      )}
    </BeerTile>
  )
}
