import { PATHS } from '@/shared/paths'
import type { ChosenBeer } from './useAdmin'

export function chosenBeer(id: string | null, name: string | null): ChosenBeer | null {
  return id === null || name === null ? null : { id, name }
}

export const entryPath = (beer: string) => `${PATHS.catalog}/${beer}`

export const queuePath = (queue: string) => `${PATHS.queues}/${queue}`

export const NEW_BREWERY = 'new'

export const knownBreweryPath = (brewery: string) => `${PATHS.knownBreweries}/${brewery}`

export const NEW_BREWERY_PATH = knownBreweryPath(NEW_BREWERY)

export function claimPath(claim: string, right: ChosenBeer): string {
  const chosen = new URLSearchParams({ beer: right.id, name: right.name })
  return `${PATHS.claims}/${claim}?${chosen.toString()}`
}

const pairOf = (beer: ChosenBeer, other?: ChosenBeer) =>
  new URLSearchParams({
    beer: beer.id,
    name: beer.name,
    ...(other !== undefined && { other: other.id, otherName: other.name }),
  })

export const movedCodePath = (gtin: string, beer: ChosenBeer, other?: ChosenBeer) =>
  `${PATHS.knownCodes}/${gtin}?${pairOf(beer, other).toString()}`

export const NEW_ENTRY_PATH = entryPath('new')

export const splitPath = (gtin: string, beer: ChosenBeer) =>
  `${NEW_ENTRY_PATH}?${new URLSearchParams({ code: gtin, beer: beer.id, name: beer.name }).toString()}`

const MERGE_STARTS = ['beer', 'nothing', 'lookAlike'] as const

export type MergeStart = (typeof MERGE_STARTS)[number]

const START = 'start'

export const mergeStartOf = (address: URLSearchParams): MergeStart =>
  MERGE_STARTS.find((start) => start === address.get(START)) ?? 'beer'

type MergeChoice = {
  readonly start: MergeStart
  readonly other: ChosenBeer
}

export function mergePath(
  beer: ChosenBeer,
  { start = 'beer', other }: Partial<MergeChoice> = {},
): string {
  const chosen = pairOf(beer, other)
  if (start !== 'beer') chosen.set(START, start)
  return `${PATHS.merge}?${chosen.toString()}`
}
