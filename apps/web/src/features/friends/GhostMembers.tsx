import { Card } from '@/shared/components/Card/Card'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import { GhostMemberRow } from './GhostMemberRow'
import styles from './MemberList.module.css'

const ROWS = 6

export function GhostMembers() {
  return (
    <Ghosts>
      <div className={styles.list}>
        <Card className={styles.card}>
          {placesOf(ROWS).map((place) => (
            <GhostMemberRow key={place} detail={<GhostLine length="short" />} />
          ))}
        </Card>
      </div>
    </Ghosts>
  )
}
