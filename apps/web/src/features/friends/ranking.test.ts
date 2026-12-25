import { describe, expect, it } from 'vitest'
import { foldRanking, rankPiles, type RankedPile, type RankedRow } from './ranking'
import { pileWith } from './testFriends'

const rankingOf = (length: number, mine: number | null = null): readonly RankedPile[] =>
  rankPiles(
    Array.from({ length }, (_, place) =>
      pileWith({ username: `Pile ${place}`, isYou: place === mine, beerCount: 100 - place }),
    ),
  )

const placesOf = (rows: readonly RankedRow[]) =>
  rows.map(({ pile }) => Number(pile.username.replace('Pile ', '')))

describe('rankPiles', () => {
  it('gives the same rank to equal piles, and skips the next one', () => {
    const piles = [9, 7, 7, 2].map((beerCount) => pileWith({ beerCount }))
    expect(rankPiles(piles).map(({ rank }) => rank)).toEqual([1, 2, 2, 4])
  })
})

describe('foldRanking', () => {
  it('keeps a short ranking whole', () => {
    expect(placesOf(foldRanking(rankingOf(9)))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('stops a long one after seven rows', () => {
    expect(placesOf(foldRanking(rankingOf(10, 6)))).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it.each([
    { mine: 7, shown: [0, 1, 2, 3, 6, 7, 8] },
    { mine: 30, shown: [0, 1, 2, 3, 29, 30, 31] },
    { mine: 39, shown: [0, 1, 2, 3, 38, 39] },
  ])('shows my neighbors too when I am at place $mine', ({ mine, shown }) => {
    const rows = foldRanking(rankingOf(40, mine))
    expect(placesOf(rows)).toEqual(shown)
    expect(placesOf(rows.filter(({ isAfterGap }) => isAfterGap))).toEqual([mine - 1])
  })
})
