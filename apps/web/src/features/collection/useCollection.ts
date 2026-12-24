import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { problemOf } from '@/shared/api/problem'
import { toCollectedBeer, type Collection } from './collectedBeer'
import { COLLECTION_KEY } from './collectionCache'

const COLLECTION_STALE_TIME_MS = 300_000

async function readCollection(): Promise<Collection> {
  const { beers, progress } = dataOf(await apiClient.GET('/me/collection'))
  return { beers: beers.map(toCollectedBeer), progress }
}

export function useCollection() {
  const { data, error, isPaused, isFetching, refetch } = useQuery({
    queryKey: COLLECTION_KEY,
    queryFn: readCollection,
    staleTime: COLLECTION_STALE_TIME_MS,
  })
  return {
    collection: data,
    problem: problemOf(error, isPaused),
    isReading: isFetching,
    retry: () => void refetch(),
  }
}
