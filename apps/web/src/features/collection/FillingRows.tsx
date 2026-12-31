import { clsx } from 'clsx'
import { pourOf } from '@/features/beers/pour'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import textStyles from '@/styles/text.module.css'
import styles from './BeerLine.module.css'

export function FillingRows({ count }: { readonly count: number }) {
  return placesOf(count).map((place) => (
    <div key={place} className={styles.line}>
      <span className={styles.picture} style={pourOf(place)}>
        <CrimpedFrame shape="portrait" look="filling" />
      </span>
      <span className={styles.words}>
        <span className={clsx(textStyles.clamped, styles.name)}>
          <GhostLine length="long" />
        </span>
        <GhostLine length="short" />
      </span>
    </div>
  ))
}
