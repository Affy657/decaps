import { ChevronDown } from 'lucide-react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { formatInSentence } from '@/features/collection/formatName'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ChosenFavorites.module.css'
import { FAVORITE_PLACES } from './favoriteChoice'

export type ChosenFavorite = { readonly beer: CollectedBeer; readonly format: BeerFormat }

type ChosenFavoritesProps = {
  readonly favorites: readonly ChosenFavorite[]
  readonly onOpen: (beer: CollectedBeer) => void
}

export function ChosenFavorites({ favorites, onOpen }: ChosenFavoritesProps) {
  const texts = useTexts()
  const open = (beer: CollectedBeer) => {
    vibrate('tap')
    onOpen(beer)
  }
  return (
    <ul className={styles.places} aria-label={texts.favorites.chosenBeers}>
      {favorites.map(({ beer, format }, index) => (
        <li key={beer.id}>
          <button
            type="button"
            className={styles.place}
            aria-haspopup="dialog"
            aria-label={texts.favorites.open(index + 1, beer.name, formatInSentence(format, texts))}
            onClick={() => open(beer)}
          >
            <BeerFrame beer={beer} format={format} />
            <span className={styles.format}>
              {texts.beer.volume(volumeOf(format))}
              {beer.formats.length > 1 && (
                <ChevronDown className={styles.more} aria-hidden="true" />
              )}
            </span>
          </button>
        </li>
      ))}
      {Array.from({ length: FAVORITE_PLACES - favorites.length }, (_, place) => (
        <li key={place} className={styles.place} aria-hidden="true">
          <CrimpedFrame shape="portrait" look="ghost" />
        </li>
      ))}
    </ul>
  )
}
