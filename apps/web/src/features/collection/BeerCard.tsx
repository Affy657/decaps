import { memo } from 'react'
import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import styles from './BeerCard.module.css'
import { beerLabel } from './beerLabel'
import type { CollectedBeer } from './collectedBeer'
import { Heart } from './Heart'
import { useShownCollection } from './shownCollection'

export const BeerCard = memo(function BeerCard({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const shown = useShownCollection()
  const { id, formats, liked, rating } = beer
  return (
    <Link
      className={styles.card}
      to={beerPath(id)}
      state={shown}
      aria-label={beerLabel(beer, texts)}
    >
      <BeerTile
        beer={beer}
        format={formats[0].format}
        formatCount={formats.length}
        rating={rating}
        opens={id}
      >
        {formats.length > 1 && <span className={styles.formats}>{formats.length}</span>}
        {liked && (
          <span className={styles.heart}>
            <Heart />
          </span>
        )}
      </BeerTile>
    </Link>
  )
})
