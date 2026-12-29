import type { ReactNode } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { memberAdditionsPath } from '@/shared/paths'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ReviewFacts.module.css'
import { shownCode } from './shownCode'
import { useDayName } from './useDayName'
import { useAdminTexts } from './useAdminTexts'

type SourceProps = {
  readonly member: string | null
  readonly sentAt: string
  readonly readAt: number
  readonly gtin?: string
  readonly children?: ReactNode
}

export function Source({ member, sentAt, readAt, gtin, children }: SourceProps) {
  const { identify } = useTexts()
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  return (
    <div>
      <p>{admin.addedBy(dayName(sentAt), member)}</p>
      {gtin !== undefined && <p>{identify.code(shownCode(gtin))}</p>}
      {children}
      {member !== null && (
        <div className={styles.member}>
          <ButtonLink variant="ghost" to={memberAdditionsPath(member)}>
            {admin.seeAdditions(member)}
          </ButtonLink>
        </div>
      )}
    </div>
  )
}

type ReviewFactsProps = {
  readonly picture: ReactNode
  readonly name: string
  readonly children: ReactNode
}

export function ReviewFacts({ picture, name, children }: ReviewFactsProps) {
  return (
    <div className={styles.facts}>
      <div className={styles.picture}>{picture}</div>
      <div className={styles.words}>
        <h2 className={styles.name}>{name}</h2>
        {children}
      </div>
    </div>
  )
}
