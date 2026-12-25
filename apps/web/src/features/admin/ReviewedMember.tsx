import type { ReactNode } from 'react'
import type { ReportToCheck } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import styles from './AdminPages.module.css'
import memberStyles from './ReviewedMember.module.css'

type ReviewedMemberProps = {
  readonly member: Pick<ReportToCheck, 'username' | 'badgeColor' | 'photo'>
  readonly detail: string
  readonly words?: string | undefined
  readonly children: ReactNode
}

export function ReviewedMember({ member, detail, words, children }: ReviewedMemberProps) {
  return (
    <>
      <div className={memberStyles.badge}>
        <MemberBadge member={member} />
      </div>
      <FoamPanel>
        <div className={styles.details}>
          <div>
            <h2 className={memberStyles.name}>{member.username}</h2>
            <p className={styles.text}>{detail}</p>
          </div>
          {words !== undefined && (
            <Card>
              <p className={memberStyles.words}>{words}</p>
            </Card>
          )}
          {children}
        </div>
      </FoamPanel>
    </>
  )
}
