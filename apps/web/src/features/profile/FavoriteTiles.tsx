import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { BeerTile } from '@/features/beers/BeerTile'
import type { PicturedBeer } from '@/features/beers/beerPhotos'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { beerPath } from '@/shared/paths'
import styles from './FavoriteTiles.module.css'

export const FAVORITE_PLACES = 4

type FavoriteTilesProps = {
  readonly title: string
  readonly action?: ReactNode
  readonly children: ReactNode
}

export function FavoriteTiles({ title, action, children }: FavoriteTilesProps) {
  return (
    <section>
      <div className={styles.heading}>
        <h2 className={styles.title}>{title}</h2>
        {action}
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
  return (
    <li>
      <Link className={styles.beer} to={beerPath(beer.id)} aria-label={beer.name}>
        <BeerTile beer={beer} format={format} rating={null} />
      </Link>
    </li>
  )
}
