import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { startingFromCopy } from '@/shared/api/copies'
import { problemOf } from '@/shared/api/problem'
import { toCollectedBeer, type Collection } from './collectedBeer'
import { COLLECTION_KEY } from './collectionCache'
import { isCollection } from './copiedCollection'

const COLLECTION_STALE_TIME_MS = 300_000

async function readCollection(): Promise<Collection> {
  const { beers, ...rest } = dataOf(await apiClient.GET('/me/collection'))
  return { beers: beers.map(toCollectedBeer), ...rest }
}

export function useCollectionQuery() {
  return useQuery({
    queryKey: COLLECTION_KEY,
    queryFn: readCollection,
    ...startingFromCopy('collection', isCollection, COLLECTION_STALE_TIME_MS),
  })
}

export function useCollection() {
  const { data, dataUpdatedAt, error, isPaused, refetch } = useCollectionQuery()
  return {
    collection: data,
    readAt: dataUpdatedAt,
    problem: problemOf(error, isPaused),
    retry: () => void refetch(),
  }
}
