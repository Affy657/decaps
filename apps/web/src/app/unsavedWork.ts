import type { QueryClient } from '@tanstack/react-query'
import { readAbandonedChanges } from '@/features/collection/useUnsavedChange'

const UNDO_MARGIN_MS = 10_000

export function hasUnsavedWork(queryClient: QueryClient): boolean {
  const abandoned = readAbandonedChanges(queryClient)
  const mutations = queryClient.getMutationCache().getAll()
  return mutations.some(({ state: { status, submittedAt, variables } }) =>
    status === 'success'
      ? Date.now() - submittedAt < UNDO_MARGIN_MS
      : status !== 'error' || !abandoned.has(variables),
  )
}
