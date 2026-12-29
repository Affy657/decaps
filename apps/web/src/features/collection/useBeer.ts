import { useQuery, type QueryClient } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type CatalogBeer } from '@/shared/api/client'

async function readBeer(beer: string): Promise<CatalogBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}', { params: { path: { beer } } }))
}

const BEERS_KEY = ['beers']
const beerKey = (beer: string) => [...BEERS_KEY, beer]

export const readBeerAgain = (queryClient: QueryClient, beer: string) =>
  queryClient.invalidateQueries({ queryKey: beerKey(beer) })

export const forgetReadBeers = (queryClient: QueryClient) =>
  queryClient.removeQueries({ queryKey: BEERS_KEY })

export function useBeer(beer: string) {
  return useQuery({ queryKey: beerKey(beer), queryFn: () => readBeer(beer) })
}
