import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { CollectedBeer, Collection } from './collectedBeer'
import { SAMPLE_COLLECTION } from './sampleCollection'

const COLLECTION_KEY = ['collection']

type Opinion = Pick<CollectedBeer, 'rating' | 'liked'>

export function useCollection() {
  return useQuery<Collection>({
    queryKey: COLLECTION_KEY,
    queryFn: () => Promise.resolve(SAMPLE_COLLECTION),
    staleTime: Infinity,
    gcTime: Infinity,
  })
}

export function useGiveOpinion() {
  const queryClient = useQueryClient()
  return (id: string, opinion: Partial<Opinion>) =>
    queryClient.setQueryData<Collection>(
      COLLECTION_KEY,
      (collection) =>
        collection && {
          ...collection,
          beers: collection.beers.map((beer) => (beer.id === id ? { ...beer, ...opinion } : beer)),
        },
    )
}
