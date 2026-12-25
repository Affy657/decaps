import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import { FavoriteShelf } from './FavoriteShelf'
import { FAVORITE_PLACES } from './FavoriteTiles'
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
          <li key={beer.id} className={styles.place}>
            <Link className={styles.beer} to={beerPath(beer.id)} aria-label={beer.name}>
              <BeerFrame beer={beer} format={beer.formats[0].format} />
              <span className={styles.name}>{beer.name}</span>
            </Link>
          </li>
        ))}
        {emptyPlaces > 0 && <EmptyPlaces count={emptyPlaces} />}
      </FavoriteShelf>
    </section>
  )
}
