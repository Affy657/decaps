import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { Card } from '@/shared/components/Card/Card'
import { GhostMine } from './GhostMine'
import styles from './MyPlace.module.css'

export function GhostPlace() {
  return (
    <Card className={styles.card}>
      <GhostMine />
      <GhostButton shape="chip" />
    </Card>
  )
}
