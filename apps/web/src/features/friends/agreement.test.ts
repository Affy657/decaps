import { describe, expect, it } from 'vitest'
import { beerWith } from '@/features/collection/testBeers'
import { toRating } from '@/shared/domain/rating'
import { commonTastesOf } from './agreement'

const collectionRated = (ratings: Record<string, number | null>) =>
  Object.entries(ratings).map(([id, rating]) =>
    beerWith({ id, rating: rating === null ? null : toRating(rating) }),
  )

const tastesOf = (mine: Record<string, number | null>, theirs: Record<string, number | null>) =>
  commonTastesOf(collectionRated(mine), collectionRated(theirs))

describe('commonTastesOf', () => {
  it('agrees fully on the same ratings, and no beer divides', () => {
    const ratings = { a: 4, b: 0.5, c: 5 }
    expect(tastesOf(ratings, ratings)).toEqual({ agreement: 100, mostDivisive: null })
  })

  it('loses a quarter for each star between the ratings, on average', () => {
    expect(tastesOf({ a: 4, b: 3, c: 5 }, { a: 3, b: 3, c: 3 })?.agreement).toBe(75)
  })

  it('never falls below zero', () => {
    expect(tastesOf({ a: 5, b: 5, c: 5 }, { a: 0.5, b: 0.5, c: 0.5 })?.agreement).toBe(0)
  })

  it('never rounds up to a full agreement', () => {
    const mine = Object.fromEntries(Array.from({ length: 40 }, (_, place) => [`beer-${place}`, 4]))
    expect(tastesOf(mine, { ...mine, 'beer-0': 4.5 })?.agreement).toBe(99)
  })

  it('finds the beer with the widest gap, whoever prefers it', () => {
    const tastes = tastesOf({ a: 4, b: 1, c: 5, d: 3 }, { a: 3, b: 4.5, c: 3, d: 3 })
    expect(tastes?.mostDivisive).toMatchObject({
      beer: { id: 'b' },
      myRating: 1,
      theirRating: 4.5,
    })
  })

  it('keeps the first beer of my collection when two are even', () => {
    const tastes = tastesOf({ b: 5, a: 1, c: 3 }, { a: 3, b: 3, c: 3 })
    expect(tastes?.mostDivisive?.beer.id).toBe('b')
  })

  it('leaves out the beers that one of us did not rate or does not have', () => {
    const tastes = tastesOf(
      { a: 4, b: 4, c: 4, unratedByThem: 5, onlyMine: 5, unratedByMe: null },
      { a: 4, b: 4, c: 4, unratedByThem: null, onlyTheirs: 1, unratedByMe: 1 },
    )
    expect(tastes).toEqual({ agreement: 100, mostDivisive: null })
  })

  it('says nothing under three beers rated by both', () => {
    expect(tastesOf({ a: 5, b: 5, c: null }, { a: 1, b: 1, c: 1 })).toBeNull()
    expect(tastesOf({}, {})).toBeNull()
  })
})
