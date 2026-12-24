import type { QueryClient } from '@tanstack/react-query'

const UNDO_MARGIN_MS = 10_000

export function hasUnsavedWork(queryClient: QueryClient): boolean {
  const mutations = queryClient.getMutationCache().getAll()
  return mutations.some(
    ({ state }) => state.status !== 'success' || Date.now() - state.submittedAt < UNDO_MARGIN_MS,
  )
}
