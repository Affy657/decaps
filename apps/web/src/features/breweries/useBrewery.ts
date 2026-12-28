import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type Brewery } from '@/shared/api/client'

async function readBrewery(brewery: string): Promise<Brewery> {
  return dataOf(await apiClient.GET('/breweries/{brewery}', { params: { path: { brewery } } }))
}

export function useBrewery(brewery: string) {
  return useQuery({ queryKey: ['breweries', brewery], queryFn: () => readBrewery(brewery) })
}
