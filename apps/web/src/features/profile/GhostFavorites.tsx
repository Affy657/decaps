import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import tray from './ChooseFavorites.module.css'
import places from './ChosenFavorites.module.css'
import { FAVORITE_PLACES } from './favoriteChoice'
import { placesOf } from '@/shared/placesOf'
import styles from './GhostFavorites.module.css'

export function GhostFavorites() {
  return (
    <div className={tray.footer} data-surface="light" aria-hidden="true">
      <FoamEdge />
      <div className={tray.choice}>
        <span />
        <div className={places.places}>
          {placesOf(FAVORITE_PLACES).map((place) => (
            <span key={place} className={places.place}>
              <CrimpedFrame shape="portrait" look="ghost" />
              <span className={styles.volume}>
                <GhostLine length="full" />
              </span>
            </span>
          ))}
        </div>
        <GhostButton />
      </div>
    </div>
  )
}
