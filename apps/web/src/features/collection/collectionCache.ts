import type { QueryClient } from '@tanstack/react-query'
import type { Progress } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import type { CollectedBeer, Collection } from './collectedBeer'

export const COLLECTION_KEY = ['collection']

export type Favorite = { readonly beer: string; readonly format: BeerFormat }
export type Opinion = Pick<CollectedBeer, 'rating' | 'liked' | 'taste'>

export const readAgain = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: COLLECTION_KEY })

const withoutBeer = ({ beers }: Collection, { id }: CollectedBeer) =>
  beers.filter((beer) => beer.id !== id)

async function change(
  queryClient: QueryClient,
  update: (collection: Collection) => Collection,
): Promise<{ readonly hasStoppedReading: boolean }> {
  const isReading = queryClient.isFetching({ queryKey: COLLECTION_KEY }) > 0
  if (isReading) await queryClient.cancelQueries({ queryKey: COLLECTION_KEY })
  const updatedAt = queryClient.getQueryState(COLLECTION_KEY)?.dataUpdatedAt ?? 0
  queryClient.setQueryData<Collection>(
    COLLECTION_KEY,
    (collection) => collection && update(collection),
    { updatedAt },
  )
  return { hasStoppedReading: isReading }
}

export async function addToCollection(
  queryClient: QueryClient,
  beer: CollectedBeer,
  progress: Progress | null,
): Promise<void> {
  const { hasStoppedReading } = await change(queryClient, (collection) => ({
    ...collection,
    beers: [beer, ...withoutBeer(collection, beer)],
    progress: progress ?? collection.progress,
  }))
  if (hasStoppedReading || progress === null) void readAgain(queryClient)
}

export async function changeOpinion(
  queryClient: QueryClient,
  beerId: string,
  opinion: Partial<Opinion>,
): Promise<void> {
  const { hasStoppedReading } = await change(queryClient, (collection) => ({
    ...collection,
    beers: collection.beers.map((beer) => (beer.id === beerId ? { ...beer, ...opinion } : beer)),
  }))
  if (hasStoppedReading) void readAgain(queryClient)
}

function withFormats(
  beer: CollectedBeer,
  isKept: (format: BeerFormat) => boolean,
): readonly CollectedBeer[] {
  const [first, ...others] = beer.formats.filter(({ format }) => isKept(format))
  return first === undefined ? [] : [{ ...beer, formats: [first, ...others] }]
}

export async function removeFromCollection(
  queryClient: QueryClient,
  beer: CollectedBeer,
  removed: BeerFormat | null,
): Promise<void> {
  await change(queryClient, (collection) => ({
    ...collection,
    beers: collection.beers.flatMap((kept) => {
      if (kept.id !== beer.id) return [kept]
      return withFormats(kept, (format) => removed !== null && format !== removed)
    }),
  }))
}

export async function giveBack(
  queryClient: QueryClient,
  beer: CollectedBeer,
  returned: BeerFormat | null,
): Promise<void> {
  await change(queryClient, (collection) => {
    const kept = collection.beers.find(({ id }) => id === beer.id)
    const isOwned = (format: BeerFormat) =>
      returned === null ||
      format === returned ||
      kept?.formats.some((owned) => owned.format === format) === true
    const back = withFormats({ ...beer, ...kept, formats: beer.formats }, isOwned)
    return { ...collection, beers: [...back, ...withoutBeer(collection, beer)] }
  })
}

export async function changeFavorites(
  queryClient: QueryClient,
  favorites: readonly Favorite[],
): Promise<void> {
  const formatOf = (beerId: string) => favorites.find(({ beer }) => beer === beerId)?.format ?? null
  await change(queryClient, (collection) => ({
    ...collection,
    favorites: favorites.map(({ beer }) => beer),
    beers: collection.beers.map((beer) => ({ ...beer, favoriteFormat: formatOf(beer.id) })),
  }))
}
