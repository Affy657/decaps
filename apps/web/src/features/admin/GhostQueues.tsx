import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import styles from './AdminPages.module.css'
import { GhostAdminRows } from './GhostAdminRows'
import sectionStyles from './QueueSection.module.css'

const QUEUES = 3
const ROWS = 3

function GhostQueue() {
  return (
    <GhostAdminRows
      count={ROWS}
      heading={
        <div className={sectionStyles.ghostHead}>
          <GhostLine />
        </div>
      }
    />
  )
}

export function GhostQueues({ count = QUEUES }: { readonly count?: number }) {
  return (
    <Ghosts>
      <div className={styles.board}>
        {placesOf(count).map((place) => (
          <GhostQueue key={place} />
        ))}
      </div>
    </Ghosts>
  )
}
