import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { beerLabel } from './beerLabel'
import styles from './BeerRow.module.css'
import type { CollectedBeer } from './collectedBeer'
import { Heart } from './Heart'
import { RatingCap } from '@/features/beers/RatingCap'

export function BeerRow({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { id, name, photo, color, formats, liked, rating } = beer
  const count = texts.collection.formats(formats.length)
  const summary = color === null ? count : `${texts.beer.colors[color]}, ${count}`
  return (
    <Link
      className={styles.row}
      to={`${PATHS.collection}/${id}`}
      aria-label={beerLabel(beer, texts)}
    >
      <span className={styles.picture}>
        <BeerFrame name={name} photo={photo} color={color} format={formats[0].format} />
      </span>
      <span className={styles.words}>
        <span className={styles.name}>{name}</span>
        <span className={styles.summary}>{summary}</span>
      </span>
      {liked && <Heart />}
      {rating !== null && <RatingCap rating={rating} place="row" />}
    </Link>
  )
}
