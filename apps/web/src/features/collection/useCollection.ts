import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { problemOf } from '@/shared/api/problem'
import { toCollectedBeer, type Collection } from './collectedBeer'
import { COLLECTION_KEY } from './collectionCache'

const COLLECTION_STALE_TIME_MS = 300_000

async function readCollection(): Promise<Collection> {
  const { beers, favorites, progress } = dataOf(await apiClient.GET('/me/collection'))
  return { beers: beers.map(toCollectedBeer), favorites, progress }
}

export function useCollectionQuery() {
  return useQuery({
    queryKey: COLLECTION_KEY,
    queryFn: readCollection,
    staleTime: COLLECTION_STALE_TIME_MS,
  })
}

export function useCollection() {
  const { data, error, isPaused, refetch } = useCollectionQuery()
  return {
    collection: data,
    problem: problemOf(error, isPaused),
    retry: () => void refetch(),
  }
}
