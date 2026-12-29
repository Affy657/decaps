import type { OwnAddition, ReviewStatus } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { PanelRow } from './PanelRow'
import { useOwnAdditions } from './useOwnAdditions'

const countOf = (additions: readonly OwnAddition[], wanted: ReviewStatus) =>
  additions.filter(({ status }) => status === wanted).length

export function SentBeers() {
  const { sentBeers } = useTexts()
  const { data: additions = [] } = useOwnAdditions()
  if (additions.length === 0) return null
  return (
    <PanelRow to={PATHS.sentBeers} title={sentBeers.title}>
      <span>
        {sentBeers.count(
          countOf(additions, 'toCheck'),
          countOf(additions, 'approved'),
          countOf(additions, 'rejected'),
        )}
      </span>
    </PanelRow>
  )
}
