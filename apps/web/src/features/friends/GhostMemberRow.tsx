import type { ReactNode } from 'react'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './MemberList.module.css'

type GhostMemberRowProps = {
  readonly detail?: ReactNode
  readonly children?: ReactNode
}

export function GhostMemberRow({ detail, children }: GhostMemberRowProps) {
  return (
    <div className={styles.row}>
      <span className={styles.member}>
        <GhostBadge />
        <span className={styles.words}>
          <span className={styles.name}>
            <GhostLine />
          </span>
          {detail}
        </span>
      </span>
      {children}
    </div>
  )
}
