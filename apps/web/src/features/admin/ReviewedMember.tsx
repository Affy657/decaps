import type { ReactNode } from 'react'
import type { ReportToCheck } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath } from '@/shared/paths'
import styles from './AdminPages.module.css'
import memberStyles from './ReviewedMember.module.css'

type ReviewedMemberProps = {
  readonly member: Pick<ReportToCheck, 'username' | 'badgeColor' | 'photo'>
  readonly detail: string
  readonly words?: string | null
  readonly tag?: ReactNode
  readonly children: ReactNode
}

export function ReviewedMember({
  member,
  detail,
  words = null,
  tag,
  children,
}: ReviewedMemberProps) {
  const { admin } = useTexts()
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
            {tag}
          </div>
          {words !== null && (
            <Card>
              <p className={memberStyles.words}>{words}</p>
            </Card>
          )}
          <ButtonLink variant="ghost" to={memberPath(member.username)}>
            {admin.seeProfile}
          </ButtonLink>
          {children}
        </div>
      </FoamPanel>
    </>
  )
}
