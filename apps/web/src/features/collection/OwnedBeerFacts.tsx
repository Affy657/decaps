import type { DescribedBeer } from '@/features/beers/beerFacts'
import { capitalized } from '@/shared/capitalized'
import { ChipLink } from '@/shared/components/Chip/ChipLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { filteredCollectionPath } from './collectionView'
import styles from './OwnedBeerFacts.module.css'

export function OwnedBeerFacts({ beer }: { readonly beer: DescribedBeer }) {
  const texts = useTexts()
  const { color, style, alcoholByVolume } = beer
  return (
    <div className={styles.facts}>
      {(color !== null || style !== null) && (
        <ul className={styles.links} aria-label={texts.beerPage.colorAndStyle}>
          {color !== null && (
            <li>
              <ChipLink to={filteredCollectionPath(color)} beerColor={color}>
                {texts.beer.colors[color]}
              </ChipLink>
            </li>
          )}
          {style !== null && (
            <li>
              <ChipLink to={filteredCollectionPath(style)}>
                {capitalized(texts.beer.styles[style])}
              </ChipLink>
            </li>
          )}
        </ul>
      )}
      {alcoholByVolume !== null && <span>{texts.beer.alcohol(alcoholByVolume)}</span>}
    </div>
  )
}
