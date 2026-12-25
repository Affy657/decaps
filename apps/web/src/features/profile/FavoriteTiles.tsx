import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import type { PicturedBeer } from '@/features/beers/beerPhotos'
import { formatInSentence } from '@/features/collection/formatName'
import type { BeerColor } from '@/shared/domain/beer'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import styles from './FavoriteTiles.module.css'
import { SectionHeading } from './SectionHeading'

export const FAVORITE_PLACES = 4

type FavoriteTilesProps = {
  readonly title: string
  readonly children: ReactNode
}

export function FavoriteTiles({ title, children }: FavoriteTilesProps) {
  return (
    <section>
      <div className={styles.heading}>
        <SectionHeading title={title} />
      </div>
      <ul className={styles.tiles} aria-label={title}>
        {children}
      </ul>
    </section>
  )
}

type FavoriteTileProps = {
  readonly beer: PicturedBeer & { readonly id: string; readonly color: BeerColor | null }
  readonly format: BeerFormat
}

export function FavoriteTile({ beer, format }: FavoriteTileProps) {
  const texts = useTexts()
  return (
    <li>
      <Link
        className={styles.beer}
        to={beerPath(beer.id)}
        aria-label={`${beer.name}, ${formatInSentence(format, texts)}`}
      >
        <BeerTile beer={beer} format={format} rating={null} />
        <span className={styles.format}>{texts.beer.volume(volumeOf(format))}</span>
      </Link>
    </li>
  )
}
