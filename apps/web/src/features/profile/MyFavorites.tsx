import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { FAVORITE_PLACES, FavoriteTile, FavoriteTiles } from './FavoriteTiles'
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
          <ButtonLink variant="ghost" to={PATHS.favorites}>
            {profile.changeFavorites}
          </ButtonLink>
        )
      }
    >
      {favorites.map((beer) => (
        <FavoriteTile key={beer.id} beer={beer} format={beer.formats[0].format} />
      ))}
      {emptyPlaces > 0 && <EmptyPlaces count={emptyPlaces} />}
    </FavoriteTiles>
  )
}
