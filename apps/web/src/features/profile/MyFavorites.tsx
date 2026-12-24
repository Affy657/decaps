import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { FAVORITE_PLACES, FavoriteTiles } from './FavoriteTiles'
import styles from './MyFavorites.module.css'

function EmptyPlaces({ count }: { readonly count: number }) {
  const { profile } = useTexts()
  return (
    <li className={styles.places} style={{ '--places': `${count}` }}>
      <Link className={styles.link} to={PATHS.favorites} aria-label={profile.chooseFavorites}>
        {Array.from({ length: count }, (_, place) => (
          <CrimpedFrame key={place} shape="portrait" look="ghost">
            <Plus className={styles.plus} aria-hidden="true" />
          </CrimpedFrame>
        ))}
      </Link>
    </li>
  )
}

export function MyFavorites({ favorites }: { readonly favorites: readonly CollectedBeer[] }) {
  const { profile } = useTexts()
  const emptyPlaces = FAVORITE_PLACES - favorites.length
  return (
    <FavoriteTiles
      title={favorites.length === 0 ? profile.noFavorites : profile.favorites}
      action={
        favorites.length > 0 && (
          <Link className={styles.change} to={PATHS.favorites}>
            {profile.changeFavorites}
          </Link>
        )
      }
    >
      {favorites.map((beer) => (
        <li key={beer.id}>
          <Link
            className={styles.beer}
            to={`${PATHS.collection}/${beer.id}`}
            aria-label={beer.name}
          >
            <BeerTile beer={beer} format={beer.formats[0].format} rating={null} />
          </Link>
        </li>
      ))}
      {emptyPlaces > 0 && <EmptyPlaces count={emptyPlaces} />}
    </FavoriteTiles>
  )
}
