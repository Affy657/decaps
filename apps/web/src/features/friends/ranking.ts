import type { Pile, WorldPlace } from '@/shared/api/client'
import type { Statistic } from '@/shared/domain/statistic'

const FIRST_PLACES = 3
export const ROWS = 5
const LONGEST_WHOLE_RANKING = 7

const placedIn =
  (piles: readonly Pile[], statistic: Statistic) =>
  (pile: Pile, position: number): WorldPlace => ({
    ...pile,
    place: position + 1,
    rank: 1 + piles.filter(({ scores }) => scores[statistic] > pile.scores[statistic]).length,
  })

export const rankPiles = (piles: readonly Pile[], statistic: Statistic): readonly WorldPlace[] =>
  piles
    .toSorted((one, other) => other.scores[statistic] - one.scores[statistic])
    .map(placedIn(piles, statistic))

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

export function myRankAmong(piles: readonly Pile[], statistic: Statistic): number | null {
  const mine = myPlaceIn(rankPiles(piles, statistic))
  return mine === undefined || mine.scores[statistic] === 0 ? null : mine.rank
}
