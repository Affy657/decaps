import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { OwnAddition, ReviewStatus } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './SentBeers.module.css'
import { useOwnAdditions } from './useOwnAdditions'

const countOf = (additions: readonly OwnAddition[], wanted: ReviewStatus) =>
  additions.filter(({ status }) => status === wanted).length

export function SentBeers() {
  const { sentBeers } = useTexts()
  const { data: additions = [] } = useOwnAdditions()
  if (additions.length === 0) return null
  return (
    <Link className={styles.link} to={PATHS.sentBeers}>
      <span className={styles.words}>
        <span className={styles.title}>{sentBeers.title}</span>
        <span>
          {sentBeers.count(
            countOf(additions, 'toCheck'),
            countOf(additions, 'approved'),
            countOf(additions, 'rejected'),
          )}
        </span>
      </span>
      <ChevronRight className={styles.chevron} aria-hidden="true" />
    </Link>
  )
}
