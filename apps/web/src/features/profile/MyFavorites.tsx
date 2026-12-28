import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { favoriteFormatOf, type CollectedBeer } from '@/features/collection/collectedBeer'
import { formatInSentence } from '@/features/collection/formatName'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FORMAT_KINDS, volumeOf } from '@/shared/domain/format'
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

function FavoriteLink({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const format = favoriteFormatOf(beer)
  return (
    <Link
      className={styles.beer}
      to={beerPath(beer.id)}
      aria-label={`${beer.name}, ${formatInSentence(format, texts)}`}
    >
      <BeerFrame beer={beer} format={format} />
      <span className={styles.words}>
        <span className={styles.name}>{beer.name}</span>
        <span className={styles.format}>
          {texts.beer.formatKinds[FORMAT_KINDS[format]]}{' '}
          <span className={styles.volume}>{texts.beer.volume(volumeOf(format))}</span>
        </span>
      </span>
    </Link>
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
            <FavoriteLink beer={beer} />
          </li>
        ))}
        {emptyPlaces > 0 && <EmptyPlaces count={emptyPlaces} />}
      </FavoriteShelf>
    </section>
  )
}
