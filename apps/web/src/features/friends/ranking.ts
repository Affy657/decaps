import type { Pile, WorldPlace } from '@/shared/api/client'

const FIRST_PLACES = 3
export const ROWS = 5
const LONGEST_WHOLE_RANKING = 7

export function rankPiles(piles: readonly Pile[]): readonly WorldPlace[] {
  return piles.map((pile, position) => ({
    ...pile,
    place: position + 1,
    rank: 1 + piles.filter(({ beerCount }) => beerCount > pile.beerCount).length,
  }))
}

export function foldRanking(places: readonly WorldPlace[]): readonly WorldPlace[] {
  if (places.length <= LONGEST_WHOLE_RANKING) return places
  const mine = places.findIndex(({ isYou }) => isYou)
  if (mine < ROWS) return places.slice(0, ROWS)
  return [...places.slice(0, FIRST_PLACES), ...places.slice(mine - 1, mine + 2)]
}

export const firstHiddenPosition = (
  places: readonly WorldPlace[],
  shown: readonly WorldPlace[],
): number => places.findIndex((place) => !shown.includes(place))

export const isAfterGap = (places: readonly WorldPlace[], position: number): boolean => {
  const before = places[position - 1]
  return before !== undefined && places[position]?.place !== before.place + 1
}

export const myPlaceIn = (places: readonly WorldPlace[]): WorldPlace | undefined =>
  places.find(({ isYou }) => isYou)
