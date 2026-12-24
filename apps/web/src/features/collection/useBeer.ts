import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type CatalogBeer } from '@/shared/api/client'

async function readBeer(beer: string): Promise<CatalogBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}', { params: { path: { beer } } }))
}

export function useBeer(beer: string) {
  return useQuery({ queryKey: ['beers', beer], queryFn: () => readBeer(beer) })
}
