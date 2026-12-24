import type { QueryClient } from '@tanstack/react-query'
import type { Progress } from '@/shared/api/client'
import type { CollectedBeer, Collection } from './collectedBeer'

export const COLLECTION_KEY = ['collection']

export type Opinion = Pick<CollectedBeer, 'rating' | 'liked'>

export function addToCollection(
  queryClient: QueryClient,
  beer: CollectedBeer,
  progress: Progress,
): void {
  queryClient.setQueryData<Collection>(
    COLLECTION_KEY,
    (collection) =>
      collection && {
        beers: [beer, ...collection.beers.filter(({ id }) => id !== beer.id)],
        progress,
      },
  )
}

export function changeOpinion(
  queryClient: QueryClient,
  beerId: string,
  opinion: Partial<Opinion>,
): void {
  queryClient.setQueryData<Collection>(
    COLLECTION_KEY,
    (collection) =>
      collection && {
        ...collection,
        beers: collection.beers.map((beer) =>
          beer.id === beerId ? { ...beer, ...opinion } : beer,
        ),
      },
  )
}
