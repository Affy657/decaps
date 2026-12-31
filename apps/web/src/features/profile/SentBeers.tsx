import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { OwnAddition, ReviewStatus } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import surfaceStyles from '@/styles/surface.module.css'
import styles from './SentBeers.module.css'
import { useOwnAdditions } from './useOwnAdditions'

const countOf = (additions: readonly OwnAddition[], wanted: ReviewStatus) =>
  additions.filter(({ status }) => status === wanted).length

export function SentBeers() {
  const { sentBeers } = useTexts()
  const { data: additions = [] } = useOwnAdditions()
  if (additions.length === 0) return null
  return (
    <Link className={clsx(surfaceStyles.raised, styles.sent)} to={PATHS.sentBeers}>
      <span className={styles.words}>
        <span className={styles.title}>{sentBeers.title}</span>{' '}
        {sentBeers.count(
          countOf(additions, 'toCheck'),
          countOf(additions, 'approved'),
          countOf(additions, 'rejected'),
        )}
      </span>
      <ChevronRight aria-hidden="true" />
    </Link>
  )
}
