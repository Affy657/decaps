import { Card } from '@/shared/components/Card/Card'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './AdminPages.module.css'
import { GhostSheet } from './GhostSheet'
import member from './ReviewedMember.module.css'

export function GhostReviewedMember() {
  return (
    <GhostSheet
      facts={
        <div className={member.badge}>
          <GhostBadge />
        </div>
      }
    >
      <div className={styles.details}>
        <div>
          <span className={member.ghostName}>
            <GhostLine length="short" />
          </span>
          <GhostLine />
        </div>
        <Card>
          <GhostLine length="long" />
        </Card>
        <GhostButton />
        <GhostButton />
      </div>
    </GhostSheet>
  )
}
