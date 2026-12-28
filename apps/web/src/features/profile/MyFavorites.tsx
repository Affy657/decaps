import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { favoriteFormatOf, type CollectedBeer } from '@/features/collection/collectedBeer'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { FavoriteBeer } from './FavoriteBeer'
import { FavoriteShelf } from './FavoriteShelf'
import { FAVORITE_PLACES } from './favoriteChoice'
import styles from './MyFavorites.module.css'
import { SectionHeading } from './SectionHeading'

function EmptyPlaces({ count }: { readonly count: number }) {
  const { profile } = useTexts()
  return (
    <li className={styles.places} style={{ '--places': `${count}` }}>
      <Link className={styles.empty} to={PATHS.favorites} aria-label={profile.chooseFavorites}>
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
  const title = favorites.length === 0 ? profile.noFavorites : profile.favorites
  return (
    <section className={styles.favorites}>
      <SectionHeading title={title}>
        {favorites.length > 0 && (
          <ButtonLink variant="ghost" to={PATHS.favorites}>
            {profile.changeFavorites}
          </ButtonLink>
        )}
      </SectionHeading>
      <FavoriteShelf title={title}>
        {favorites.map((beer) => (
          <FavoriteBeer key={beer.id} beer={beer} format={favoriteFormatOf(beer)} />
        ))}
        {emptyPlaces > 0 && <EmptyPlaces count={emptyPlaces} />}
      </FavoriteShelf>
    </section>
  )
}
