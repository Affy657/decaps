import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { memberAdditionsPath } from '@/features/friends/memberPath'
import { printedCode, toGtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ReviewFacts.module.css'
import { useDayName } from './useDayName'

function codeOf(gtin: string): string {
  const code = toGtin(gtin, 'ean_13')
  return code === null ? gtin : printedCode(code)
}

type SourceProps = {
  readonly member: string | null
  readonly sentAt: string
  readonly readAt: number
  readonly gtin?: string
}

export function Source({ member, sentAt, readAt, gtin }: SourceProps) {
  const { admin, identify } = useTexts()
  const dayName = useDayName(readAt)
  return (
    <div>
      <p>{admin.addedBy(dayName(sentAt), member)}</p>
      {gtin !== undefined && <p>{identify.code(codeOf(gtin))}</p>}
      {member !== null && (
        <Link className={styles.member} to={memberAdditionsPath(member)}>
          {admin.seeAdditions(member)}
        </Link>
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
