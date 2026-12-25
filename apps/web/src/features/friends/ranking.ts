import type { Pile } from '@/shared/api/client'

export const PODIUM_PLACES = 3
const ROWS = 7
const LONGEST_WHOLE_RANKING = 9
const ROWS_BEFORE_GAP = 4

export type RankedPile = Pile & { readonly rank: number }
export type RankedRow = { readonly pile: RankedPile; readonly isAfterGap: boolean }

export function rankPiles(piles: readonly Pile[]): readonly RankedPile[] {
  return piles.map((pile) => ({
    ...pile,
    rank: 1 + piles.filter(({ beerCount }) => beerCount > pile.beerCount).length,
  }))
}

export const isLongRanking = (piles: readonly RankedPile[]) => piles.length > LONGEST_WHOLE_RANKING

export const wholeRanking = (piles: readonly RankedPile[]): readonly RankedRow[] =>
  piles.map((pile) => ({ pile, isAfterGap: false }))

export function foldRanking(piles: readonly RankedPile[]): readonly RankedRow[] {
  if (!isLongRanking(piles)) return wholeRanking(piles)
  const mine = piles.findIndex(({ isYou }) => isYou)
  if (mine < ROWS) return wholeRanking(piles.slice(0, ROWS))
  const neighbors = piles.slice(mine - 1, mine + 2)
  return [
    ...wholeRanking(piles.slice(0, ROWS_BEFORE_GAP)),
    ...neighbors.map((pile, place) => ({ pile, isAfterGap: place === 0 })),
  ]
}

export function firstHiddenPlace(rows: readonly RankedRow[]): number {
  const gap = rows.findIndex(({ isAfterGap }) => isAfterGap)
  return gap === -1 ? rows.length : gap
}
