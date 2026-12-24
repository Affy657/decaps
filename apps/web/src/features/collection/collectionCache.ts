import type { QueryClient } from '@tanstack/react-query'
import type { Progress } from '@/shared/api/client'
import type { CollectedBeer, Collection } from './collectedBeer'

export const COLLECTION_KEY = ['collection']

export type Opinion = Pick<CollectedBeer, 'rating' | 'liked'>

const readAgain = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: COLLECTION_KEY })

async function change(
  queryClient: QueryClient,
  update: (collection: Collection) => Collection,
): Promise<void> {
  const isReading = queryClient.isFetching({ queryKey: COLLECTION_KEY }) > 0
  if (isReading) await queryClient.cancelQueries({ queryKey: COLLECTION_KEY })
  const updatedAt = queryClient.getQueryState(COLLECTION_KEY)?.dataUpdatedAt ?? 0
  queryClient.setQueryData<Collection>(
    COLLECTION_KEY,
    (collection) => collection && update(collection),
    { updatedAt },
  )
  if (isReading) void readAgain(queryClient)
}

export async function addToCollection(
  queryClient: QueryClient,
  beer: CollectedBeer,
  progress: Progress | null,
): Promise<void> {
  await change(queryClient, (collection) => ({
    beers: [beer, ...collection.beers.filter(({ id }) => id !== beer.id)],
    progress: progress ?? collection.progress,
  }))
  if (progress === null) void readAgain(queryClient)
}

export async function changeOpinion(
  queryClient: QueryClient,
  beerId: string,
  opinion: Partial<Opinion>,
): Promise<void> {
  await change(queryClient, (collection) => ({
    ...collection,
    beers: collection.beers.map((beer) => (beer.id === beerId ? { ...beer, ...opinion } : beer)),
  }))
}
