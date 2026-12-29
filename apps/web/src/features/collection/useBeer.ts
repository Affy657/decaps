import { useQuery, type QueryClient } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { changeShown } from '@/shared/api/changeShown'
import { apiClient, type CatalogBeer } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

async function readBeer(beer: string): Promise<CatalogBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}', { params: { path: { beer } } }))
}

const BEERS_KEY = ['beers']
export const beerKey = (beer: string) => [...BEERS_KEY, beer]

export const readBeerAgain = (queryClient: QueryClient, beer: string) =>
  queryClient.invalidateQueries({ queryKey: beerKey(beer) })

export const forgetReadBeers = (queryClient: QueryClient) =>
  queryClient.removeQueries({ queryKey: BEERS_KEY })

export async function showWished(queryClient: QueryClient, beer: string, isWished: boolean) {
  await queryClient.cancelQueries({ queryKey: beerKey(beer) })
  changeShown<CatalogBeer>(queryClient, beerKey(beer), (known) => ({ ...known, isWished }))
  void readBeerAgain(queryClient, beer)
}

export function useBeer(beer: string) {
  return useQuery({ queryKey: beerKey(beer), queryFn: () => readBeer(beer), ...keptOnPhone })
}
