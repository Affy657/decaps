import { clsx } from 'clsx'
import { BeerTile } from '@/features/beers/BeerTile'
import { BeerLine } from '@/features/collection/BeerLine'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { CollectionLayout } from '@/features/collection/collectionView'
import { Cap } from '@/shared/components/Cap/Cap'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FavoriteOption.module.css'

type FavoriteOptionProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat
  readonly layout: CollectionLayout
  readonly place: number | null
  readonly onTap: () => void
}

export function FavoriteOption({ beer, format, layout, place, onTap }: FavoriteOptionProps) {
  const texts = useTexts()
  const cap = place !== null && (
    <span className={styles.place} aria-hidden="true">
      <Cap tone="accent">{place}</Cap>
    </span>
  )
  return (
    <button
      type="button"
      className={clsx(styles.beer, styles[layout], place !== null && styles.chosen)}
      aria-label={place === null ? beer.name : texts.favorites.chosen(beer.name, place)}
      aria-pressed={place !== null}
      onClick={onTap}
    >
      {layout === 'cards' ? (
        <>
          {cap}
          <BeerTile beer={beer} format={format} rating={null} />
        </>
      ) : (
        <BeerLine beer={beer} format={format}>
          {cap}
        </BeerLine>
      )}
    </button>
  )
}
