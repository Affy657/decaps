import { Link } from 'react-router'
import { memberAdditionsPath } from '@/features/friends/memberPath'
import type { AdditionToCheck } from '@/shared/api/client'
import { printedCode, toGtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdditionFacts.module.css'
import { AdditionPhoto } from './AdditionPhoto'
import { useDayName } from './useDayName'

function codeOf(gtin: string): string {
  const code = toGtin(gtin, 'ean_13')
  return code === null ? gtin : printedCode(code)
}

type AdditionFactsProps = {
  readonly addition: AdditionToCheck
  readonly readAt: number
}

export function AdditionFacts({ addition, readAt }: AdditionFactsProps) {
  const { admin, identify } = useTexts()
  const dayName = useDayName(readAt)
  const { beer, gtin, member, photo, addedAt } = addition
  return (
    <div className={styles.facts}>
      <div className={styles.picture}>
        <AdditionPhoto photo={photo} />
      </div>
      <div className={styles.words}>
        <h2 className={styles.name}>{beer.name}</h2>
        <p>{admin.addedBy(dayName(addedAt), member)}</p>
        <p>{identify.code(codeOf(gtin))}</p>
        {member !== null && (
          <Link className={styles.member} to={memberAdditionsPath(member)}>
            {admin.seeAdditions(member)}
          </Link>
        )}
      </div>
    </div>
  )
}
