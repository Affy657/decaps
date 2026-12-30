import { pourOf } from '@/features/beers/pour'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { GhostSheet } from './GhostSheet'
import styles from './ReviewFacts.module.css'

type GhostReviewProps = { readonly isSent?: boolean }

export function GhostReview({ isSent = false }: GhostReviewProps) {
  return (
    <GhostSheet
      facts={
        <div className={styles.facts}>
          <div className={styles.picture} style={pourOf(0)}>
            <CrimpedFrame shape="portrait" look="filling" />
          </div>
          <div className={styles.words}>
            <span className={styles.ghostName}>
              <GhostLine length="long" />
            </span>
            <GhostLine />
            {isSent && (
              <>
                <GhostLine length="long" />
                <div className={styles.member}>
                  <GhostButton shape="chip" />
                </div>
              </>
            )}
          </div>
        </div>
      }
    />
  )
}
