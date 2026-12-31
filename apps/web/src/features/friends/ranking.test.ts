import { describe, expect, it } from 'vitest'
import type { WorldPlace } from '@/shared/api/client'
import { firstHiddenPosition, foldRanking, isAfterGap, myRankAmong, rankPiles } from './ranking'
import { pileWith } from './testFriends'

const rankingOf = (length: number, mine: number | null = null): readonly WorldPlace[] =>
  rankPiles(
    Array.from({ length }, (_, position) =>
      pileWith({ isYou: position + 1 === mine, beerCount: 100 - position }),
    ),
    'beers',
  )

const placesOf = (places: readonly WorldPlace[]) => places.map(({ place }) => place)

describe('rankPiles', () => {
  it('gives the same rank to equal piles, and skips the next one', () => {
    const piles = [9, 7, 7, 2].map((beerCount) => pileWith({ beerCount }))
    expect(rankPiles(piles, 'beers').map(({ place, rank }) => [place, rank])).toEqual([
      [1, 1],
      [2, 2],
      [3, 2],
      [4, 4],
    ])
  })

  it('follows the chosen statistic, and keeps the order of the beers between equal members', () => {
    const piles = [
      pileWith({ username: 'Inès', beerCount: 63, scores: { series: 1 } }),
      pileWith({ username: 'Lucas', beerCount: 47, scores: { series: 4 } }),
      pileWith({ username: 'Théo', beerCount: 12, scores: { series: 1 } }),
    ]
    expect(
      rankPiles(piles, 'series').map(({ username, place, rank }) => [username, place, rank]),
    ).toEqual([
      ['Lucas', 1, 1],
      ['Inès', 2, 2],
      ['Théo', 3, 2],
    ])
  })
})

describe('myRankAmong', () => {
  it('gives my rank in a statistic', () => {
    const piles = [
      pileWith({ beerCount: 63, scores: { styles: 2 } }),
      pileWith({ isYou: true, beerCount: 47, scores: { styles: 9 } }),
    ]
    expect([myRankAmong(piles, 'beers'), myRankAmong(piles, 'styles')]).toEqual([2, 1])
  })

  it('gives no rank to a member who has nothing yet', () => {
    const piles = [pileWith({ beerCount: 0 }), pileWith({ isYou: true, beerCount: 0 })]
    expect(myRankAmong(piles, 'beers')).toBeNull()
  })
})

describe('foldRanking', () => {
  it('keeps a short ranking whole', () => {
    expect(placesOf(foldRanking(rankingOf(7)))).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it.each([5, null])('stops a long one after five rows when I am at place %s', (mine) => {
    expect(placesOf(foldRanking(rankingOf(8, mine)))).toEqual([1, 2, 3, 4, 5])
  })

  it.each([
    { mine: 6, shown: [1, 2, 3, 5, 6, 7] },
    { mine: 30, shown: [1, 2, 3, 29, 30, 31] },
    { mine: 40, shown: [1, 2, 3, 39, 40] },
  ])('shows my neighbors under the first three when I am at place $mine', ({ mine, shown }) => {
    expect(placesOf(foldRanking(rankingOf(40, mine)))).toEqual(shown)
  })
})

describe('isAfterGap', () => {
  it('finds the row that does not follow the one above', () => {
    const shown = foldRanking(rankingOf(40, 30))
    expect(shown.map((_, position) => isAfterGap(shown, position))).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
    ])
  })
})

describe('firstHiddenPosition', () => {
  it.each([
    { mine: 30, hidden: 3 },
    { mine: 1, hidden: 5 },
  ])('goes on from $hidden when I am at place $mine', ({ mine, hidden }) => {
    const places = rankingOf(40, mine)
    expect(firstHiddenPosition(places, foldRanking(places))).toBe(hidden)
  })
})
