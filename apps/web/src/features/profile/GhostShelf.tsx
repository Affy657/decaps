import { pourOf } from '@/features/beers/pour'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import favorite from './FavoriteBeer.module.css'
import { FAVORITE_PLACES } from './favoriteChoice'
import { FavoriteShelf } from './FavoriteShelf'
import { SectionHeading } from './SectionHeading'

export function GhostShelf({ title }: { readonly title: string }) {
  return (
    <>
      <SectionHeading title={title} />
      <FavoriteShelf title={title}>
        {placesOf(FAVORITE_PLACES).map((place) => (
          <li key={place} className={favorite.place} style={pourOf(place)}>
            <span className={favorite.beer}>
              <CrimpedFrame shape="portrait" look="filling" />
              <GhostLine length="long" />
            </span>
          </li>
        ))}
      </FavoriteShelf>
    </>
  )
}
