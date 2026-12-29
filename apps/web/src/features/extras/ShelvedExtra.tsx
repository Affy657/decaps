import { BeerTile } from '@/features/beers/BeerTile'
import { RatingCap } from '@/features/beers/RatingCap'
import { beerLabel } from '@/features/collection/beerLabel'
import { BeerLine } from '@/features/collection/BeerLine'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { CollectionLayout } from '@/features/collection/collectionView'
import { Heart } from '@/features/collection/Heart'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ShelvedExtra.module.css'

type ShelvedExtraProps = {
  readonly shelved: CollectedBeer
  readonly layout: CollectionLayout
  readonly onOpen: () => void
}

export function ShelvedExtra({ shelved, layout, onOpen }: ShelvedExtraProps) {
  const texts = useTexts()
  const { formats, liked, rating } = shelved
  const [{ format }] = formats
  return (
    <button
      type="button"
      className={styles[layout]}
      aria-label={beerLabel(shelved, texts)}
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      {layout === 'cards' ? (
        <BeerTile beer={shelved} format={format} rating={rating}>
          {liked && (
            <span className={styles.heart}>
              <Heart />
            </span>
          )}
        </BeerTile>
      ) : (
        <BeerLine beer={shelved} format={format}>
          {liked && <Heart />}
          {rating !== null && <RatingCap rating={rating} place="row" />}
        </BeerLine>
      )}
    </button>
  )
}
