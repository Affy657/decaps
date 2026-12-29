import type { QueryClient, QueryKey } from '@tanstack/react-query'

export function changeShown<Data>(
  client: QueryClient,
  queryKey: QueryKey,
  change: (data: Data) => Data,
): void {
  for (const { queryKey: key, state } of client.getQueryCache().findAll({ queryKey })) {
    client.setQueryData<Data>(key, (data) => (data === undefined ? undefined : change(data)), {
      updatedAt: state.dataUpdatedAt,
    })
  }
}
