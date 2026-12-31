import { clsx } from 'clsx'
import { pourOf } from '@/features/beers/pour'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import textStyles from '@/styles/text.module.css'
import styles from './CommonBeerRow.module.css'

export function GhostCommonBeer({ place }: { readonly place: number }) {
  return (
    <div className={styles.row}>
      <GhostBadge />
      <span className={styles.picture} style={pourOf(place)}>
        <CrimpedFrame shape="portrait" look="filling" />
      </span>
      <span className={clsx(textStyles.clamped, styles.name)}>
        <GhostLine length="long" />
      </span>
      <GhostBadge />
    </div>
  )
}
