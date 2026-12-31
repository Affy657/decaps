import { useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { problemOf } from '@/shared/api/problem'
import { FromMemory } from './FromMemory'

export function MemoryNotice({ query }: { readonly query: UseQueryResult }) {
  const queryClient = useQueryClient()
  const problem = problemOf(query.error, query.isPaused)
  if (problem === null) return null
  const retry = () => {
    void query.refetch()
    void queryClient.refetchQueries(
      { type: 'active', predicate: ({ state }) => state.status === 'error' },
      { cancelRefetch: false },
    )
  }
  return <FromMemory problem={problem} readAt={query.dataUpdatedAt} onRetry={retry} />
}
