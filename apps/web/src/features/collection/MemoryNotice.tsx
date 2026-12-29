import type { UseQueryResult } from '@tanstack/react-query'
import { problemOf } from '@/shared/api/problem'
import { FromMemory } from './FromMemory'

export function MemoryNotice({ query }: { readonly query: UseQueryResult }) {
  const problem = problemOf(query.error, query.isPaused)
  if (problem === null) return null
  return (
    <FromMemory
      problem={problem}
      readAt={query.dataUpdatedAt}
      onRetry={() => void query.refetch()}
    />
  )
}
