import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import { withShownName } from '@/features/beers/shownName'
import cardStyles from '@/features/collection/BeerCard.module.css'
import type { WishedBeer } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import styles from './WishedBeers.module.css'

const MOST_SHOWN = 3

export function WishedBeers({ wishes }: { readonly wishes: readonly WishedBeer[] }) {
  const texts = useTexts()
  return (
    <ul className={styles.tiles} aria-label={texts.wishes.title}>
      {wishes.slice(0, MOST_SHOWN).map((wish) => {
        const beer = withShownName(wish, texts)
        return (
          <li key={beer.id}>
            <Link className={cardStyles.card} to={beerPath(beer.id)} aria-label={beer.name}>
              <BeerTile beer={beer} format={beer.format} rating={null} opens={beer.id} />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
