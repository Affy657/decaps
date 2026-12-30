import type { ComponentProps } from 'react'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import styles from './TiltedBadge.module.css'

export function TiltedBadge({ member }: Pick<ComponentProps<typeof MemberBadge>, 'member'>) {
  return (
    <span className={styles.badge}>
      <MemberBadge member={member} />
    </span>
  )
}
