import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './BeerCard.module.css'
import { beerLabel } from './beerLabel'
import type { CollectedBeer } from './collectedBeer'
import { Heart } from './Heart'

export function BeerCard({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { id, name, photo, color, formats, liked, rating } = beer
  return (
    <Link
      className={styles.card}
      to={`${PATHS.collection}/${id}`}
      aria-label={beerLabel(beer, texts)}
    >
      <BeerTile name={name} color={color} format={formats[0].format} rating={rating}>
      <span className={styles.picture}>
        <BeerFrame name={name} photo={photo} color={color} format={formats[0].format} />
        {formats.length > 1 && (
          <span className={styles.formats}>{texts.collection.formats(formats.length)}</span>
        )}
        {liked && (
          <span className={styles.heart}>
            <Heart />
          </span>
        )}
      </BeerTile>
    </Link>
  )
}
