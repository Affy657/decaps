import { useQuery, type QueryClient } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { changeShown } from '@/shared/api/changeShown'
import { apiClient, type CatalogBeer } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

async function readBeer(beer: string): Promise<CatalogBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}', { params: { path: { beer } } }))
}

export const beerKey = (beer: string) => ['beers', beer]

export const readBeerAgain = (queryClient: QueryClient, beer: string) =>
  queryClient.invalidateQueries({ queryKey: beerKey(beer) })

export async function showWished(queryClient: QueryClient, beer: string, isWished: boolean) {
  const isReading = queryClient.isFetching({ queryKey: beerKey(beer) }) > 0
  await queryClient.cancelQueries({ queryKey: beerKey(beer) })
  changeShown<CatalogBeer>(queryClient, beerKey(beer), (known) => ({ ...known, isWished }))
  if (isReading) void readBeerAgain(queryClient, beer)
}

export function useBeer(beer: string) {
  return useQuery({ queryKey: beerKey(beer), queryFn: () => readBeer(beer), ...keptOnPhone })
}
