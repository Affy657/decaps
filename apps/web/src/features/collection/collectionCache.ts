import type { QueryClient } from '@tanstack/react-query'
import type { Progress } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import type { CollectedBeer, Collection } from './collectedBeer'
import { changeCopiedCollection } from './copiedCollection'

export const COLLECTION_KEY = ['collection']

export type Favorite = { readonly beer: string; readonly format: BeerFormat }
export type Opinion = Pick<CollectedBeer, 'rating' | 'liked' | 'taste'>

export const readAgain = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: COLLECTION_KEY })

type Update = (collection: Collection) => Collection

const withoutBeer = ({ beers }: Collection, { id }: CollectedBeer) =>
  beers.filter((beer) => beer.id !== id)

export async function show(
  queryClient: QueryClient,
  update: Update,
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
  const add: Update = (collection) => ({
    ...collection,
    beers: [beer, ...withoutBeer(collection, beer)],
    progress: progress ?? collection.progress,
  })
  changeCopiedCollection(add)
  const { hasStoppedReading } = await show(queryClient, add)
  if (hasStoppedReading || progress === null) void readAgain(queryClient)
}

export const withOpinion =
  (beerId: string, opinion: Partial<Opinion>): Update =>
  (collection) => ({
    ...collection,
    beers: collection.beers.map((beer) => (beer.id === beerId ? { ...beer, ...opinion } : beer)),
  })

function withFormats(
  beer: CollectedBeer,
  isKept: (format: BeerFormat) => boolean,
): readonly CollectedBeer[] {
  const [first, ...others] = beer.formats.filter(({ format }) => isKept(format))
  return first === undefined ? [] : [{ ...beer, formats: [first, ...others] }]
}

export const withoutRemoved =
  (beer: CollectedBeer, removed: BeerFormat | null): Update =>
  (collection) => ({
    ...collection,
    beers: collection.beers.flatMap((kept) => {
      if (kept.id !== beer.id) return [kept]
      return withFormats(kept, (format) => removed !== null && format !== removed)
    }),
  })

export const withReturned =
  (beer: CollectedBeer, returned: BeerFormat | null): Update =>
  (collection) => {
    const kept = collection.beers.find(({ id }) => id === beer.id)
    const isOwned = (format: BeerFormat) =>
      returned === null ||
      format === returned ||
      kept?.formats.some((owned) => owned.format === format) === true
    const back = withFormats({ ...beer, ...kept, formats: beer.formats }, isOwned)
    return { ...collection, beers: [...back, ...withoutBeer(collection, beer)] }
  }

export async function stopAwaiting(
  queryClient: QueryClient,
  beerId: string,
  sentFields: readonly string[],
): Promise<void> {
  const update: Update = (collection) => ({
    ...collection,
    beers: collection.beers.map((beer) =>
      beer.id === beerId
        ? { ...beer, awaitedFields: beer.awaitedFields.filter((it) => !sentFields.includes(it)) }
        : beer,
    ),
  })
  changeCopiedCollection(update)
  const { hasStoppedReading } = await show(queryClient, update)
  if (hasStoppedReading) void readAgain(queryClient)
}

export async function changeFavorites(
  queryClient: QueryClient,
  favorites: readonly Favorite[],
): Promise<void> {
  const formatOf = (beerId: string) => favorites.find(({ beer }) => beer === beerId)?.format ?? null
  const choose: Update = (collection) => ({
    ...collection,
    favorites: favorites.map(({ beer }) => beer),
    beers: collection.beers.map((beer) => ({ ...beer, favoriteFormat: formatOf(beer.id) })),
  })
  changeCopiedCollection(choose)
  await show(queryClient, choose)
}
