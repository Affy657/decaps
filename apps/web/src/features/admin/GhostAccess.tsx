import { Bot } from 'lucide-react'
import { Card } from '@/shared/components/Card/Card'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import pages from './AdminPages.module.css'
import styles from './AssistantPage.module.css'

export function GhostAccess() {
  return (
    <Ghosts>
      <div className={pages.section}>
        <Card className={styles.access}>
          <Bot className={pages.largeIcon} />
          <div className={styles.ghostWords}>
            <span className={styles.ghostTitle}>
              <GhostLine length="long" />
            </span>
            <GhostLine />
          </div>
          <GhostButton shape="chip" />
        </Card>
      </div>
    </Ghosts>
  )
}
