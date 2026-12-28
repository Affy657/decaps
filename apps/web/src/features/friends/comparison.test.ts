import { describe, expect, it } from 'vitest'
import { beerWith, collectionOf, formatWith } from '@/features/collection/testBeers'
import { toRating } from '@/shared/domain/rating'
import { SAMPLE_PROFILE } from '@/shared/test/answers'
import { myStatistics } from './comparison'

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
