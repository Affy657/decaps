import type { ReactNode } from 'react'
import type { BadgeColor, Tier } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import styles from './EventHeader.module.css'

type EventHeaderProps = {
  readonly member: {
    readonly username: string
    readonly badgeColor: BadgeColor
    readonly tier: Tier | null
    readonly photo: string | null
  }
  readonly day?: string
  readonly children: ReactNode
}

export function EventHeader({ member, day, children }: EventHeaderProps) {
  return (
    <div className={styles.header}>
      <MemberBadge member={member} />
      <div className={styles.words}>{children}</div>
      {day !== undefined && <p className={styles.day}>{day}</p>}
    </div>
  )
}
