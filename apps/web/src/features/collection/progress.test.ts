import { describe, expect, it } from 'vitest'
import { hasGainedLevel } from './progress'

const progressAt = (experienceInLevel: number, levelCost: number) => ({
  experience: 1000,
  level: 5,
  levelProgress: experienceInLevel / levelCost,
  remainingExperience: levelCost - experienceInLevel,
  tier: null,
})

describe('hasGainedLevel', () => {
  it.each([
    [0, 10],
    [5, 10],
    [9, 10],
    [0, 5],
  ])('is true with %i XP in the level after earning %i', (experienceInLevel, earned) => {
    expect(hasGainedLevel(progressAt(experienceInLevel, 60), earned)).toBe(true)
  })

  it.each([
    [10, 10],
    [5, 5],
    [35, 10],
  ])('is false with %i XP in the level after earning %i', (experienceInLevel, earned) => {
    expect(hasGainedLevel(progressAt(experienceInLevel, 70), earned)).toBe(false)
  })
})
