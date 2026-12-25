import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { beerLabel } from './beerLabel'
import styles from './BeerRow.module.css'
import type { CollectedBeer } from './collectedBeer'
import { Heart } from './Heart'
import { useShownCollection } from './shownCollection'
import { RatingCap } from '@/features/beers/RatingCap'

export function BeerRow({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const shown = useShownCollection()
  const { id, name, color, formats, liked, rating } = beer
  const count = texts.collection.formats(formats.length)
  const summary = color === null ? count : `${texts.beer.colors[color]}, ${count}`
  return (
    <Link
      className={styles.row}
      to={beerPath(id)}
      state={shown}
      aria-label={beerLabel(beer, texts)}
    >
      <OpenedBeer beer={id}>
        <span className={styles.picture}>
          <BeerFrame beer={beer} format={formats[0].format} />
        </span>
      </OpenedBeer>
      <span className={styles.words}>
        <span className={styles.name}>{name}</span>
        <span className={styles.summary}>{summary}</span>
      </span>
      {liked && <Heart />}
      {rating !== null && <RatingCap rating={rating} place="row" />}
    </Link>
  )
}
