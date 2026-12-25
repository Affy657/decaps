import { describe, expect, it } from 'vitest'
import { beerWith, collectionOf, formatWith } from '@/features/collection/testBeers'
import { toRating } from '@/shared/domain/rating'
import { SAMPLE_PROFILE } from '@/shared/test/answers'
import { favoriteColorOf, myStatistics } from './comparison'

const PROGRESS = {
  experience: 120,
  level: 5,
  levelProgress: 0.6,
  remainingExperience: 20,
  tier: 'copper',
} as const

describe('myStatistics', () => {
  it('counts my collection like the profile of a member', () => {
    const beers = [
      beerWith({ id: 'a', color: 'blonde', rating: toRating(4) }),
      beerWith({
        id: 'b',
        color: 'blonde',
        rating: toRating(3.5),
        formats: [formatWith('can50'), formatWith('bottle33')],
      }),
      beerWith({ id: 'c', color: null }),
    ]
    const collection = { ...collectionOf(), beers, progress: PROGRESS }
    expect(myStatistics(SAMPLE_PROFILE, collection)).toEqual({
      username: 'Adrien',
      badgeColor: 'green',
      tier: 'copper',
      photo: null,
      beerCount: 3,
      colors: [
        { color: 'blonde', beerCount: 2 },
        { color: null, beerCount: 1 },
      ],
      formatCount: 4,
      level: 5,
      averageRating: 3.8,
    })
  })
})

describe('favoriteColorOf', () => {
  it('is the color with the most beers', () => {
    const colors = [
      { color: 'blonde', beerCount: 3 },
      { color: 'black', beerCount: 7 },
    ] as const
    expect(favoriteColorOf(colors)).toBe('black')
  })

  it('leaves out the beers whose color is not known yet', () => {
    const colors = [
      { color: null, beerCount: 12 },
      { color: 'red', beerCount: 1 },
    ] as const
    expect(favoriteColorOf(colors)).toBe('red')
  })

  it('keeps the usual order of the colors when two are even', () => {
    const colors = [
      { color: 'amber', beerCount: 4 },
      { color: 'blonde', beerCount: 4 },
    ] as const
    expect(favoriteColorOf(colors)).toBe('blonde')
  })

  it('does not exist without a colored beer', () => {
    expect(favoriteColorOf([])).toBeNull()
    expect(favoriteColorOf([{ color: null, beerCount: 2 }])).toBeNull()
  })
})
