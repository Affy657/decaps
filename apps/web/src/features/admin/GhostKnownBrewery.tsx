import { Coaster } from '@/features/breweries/Coaster'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostFields } from './GhostFields'
import { GhostSheet } from './GhostSheet'
import styles from './ShownLogo.module.css'

const FIELDS = 4

export function GhostKnownBrewery() {
  return (
    <GhostSheet>
      <div className={styles.shown}>
        <div className={styles.coaster}>
          <Coaster name="" logo={null} count={0} />
        </div>
        <GhostButton shape="chip" />
      </div>
      <GhostFields count={FIELDS} />
    </GhostSheet>
  )
}
