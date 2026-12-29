import { useQuery, type QueryClient } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type CatalogBeer } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

async function readBeer(beer: string): Promise<CatalogBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}', { params: { path: { beer } } }))
}

export const beerKey = (beer: string) => ['beers', beer]

export const readBeerAgain = (queryClient: QueryClient, beer: string) =>
  queryClient.invalidateQueries({ queryKey: beerKey(beer) })

export async function showWished(queryClient: QueryClient, beer: string, isWished: boolean) {
  await queryClient.cancelQueries({ queryKey: beerKey(beer) })
  queryClient.setQueryData<CatalogBeer>(beerKey(beer), (known) => known && { ...known, isWished })
}

export function useBeer(beer: string) {
  return useQuery({ queryKey: beerKey(beer), queryFn: () => readBeer(beer), ...keptOnPhone })
}
