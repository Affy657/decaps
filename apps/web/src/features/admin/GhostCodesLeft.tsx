import { KeyRound } from 'lucide-react'
import { Card } from '@/shared/components/Card/Card'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import styles from './SecondCheck.module.css'

export function GhostCodesLeft() {
  return (
    <Ghosts>
      <div className={styles.ghostPage}>
        <Card>
          <div className={styles.left}>
            <KeyRound className={styles.icon} />
            <span className={styles.count}>
              <GhostLine length="long" />
            </span>
          </div>
        </Card>
        <GhostButton />
      </div>
    </Ghosts>
  )
}
