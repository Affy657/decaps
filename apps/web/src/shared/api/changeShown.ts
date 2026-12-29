import type { QueryClient, QueryKey } from '@tanstack/react-query'

export function changeShown<Data>(
  client: QueryClient,
  queryKey: QueryKey,
  change: (data: Data) => Data,
): void {
  for (const query of client.getQueryCache().findAll({ queryKey })) {
    const { dataUpdatedAt: updatedAt, error, status } = query.state
    client.setQueryData<Data>(
      query.queryKey,
      (data) => (data === undefined ? undefined : change(data)),
      { updatedAt },
    )
    query.setState({ error, status })
  }
}
