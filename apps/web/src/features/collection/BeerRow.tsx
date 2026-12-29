import { memo } from 'react'
import { Link } from 'react-router'
import { RatingCap } from '@/features/beers/RatingCap'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { beerLabel } from './beerLabel'
import { BeerLine } from './BeerLine'
import styles from './BeerRow.module.css'
import type { CollectedBeer } from './collectedBeer'
import { Heart } from './Heart'
import { useShownCollection } from './shownCollection'

export const BeerRow = memo(function BeerRow({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const shown = useShownCollection()
  const { id, formats, liked, rating } = beer
  return (
    <Link
      className={styles.row}
      to={beerPath(id)}
      state={shown}
      aria-label={beerLabel(beer, texts)}
    >
      <BeerLine beer={beer} format={formats[0].format} opens={id}>
        {liked && <Heart />}
        {rating !== null && <RatingCap rating={rating} place="row" />}
      </BeerLine>
    </Link>
  )
})
