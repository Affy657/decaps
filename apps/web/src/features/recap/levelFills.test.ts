import { describe, expect, it } from 'vitest'
import { levelFills } from './levelFills'
import { progressAt } from './testRecap'

describe('levelFills', () => {
  it('fills the level a little more', () => {
    const progressBefore = progressAt(4, { levelProgress: 0.4 })
    expect(levelFills({ progressBefore, progress: progressAt(4) })).toEqual([
      { level: 4, from: 0.4, to: 0.5 },
    ])
  })

  it('fills the level up, then starts the one reached, however far it is', () => {
    const progressBefore = progressAt(4, { levelProgress: 0.4 })
    expect(levelFills({ progressBefore, progress: progressAt(9) })).toEqual([
      { level: 4, from: 0.4, to: 1 },
      { level: 9, from: 0, to: 0.5 },
    ])
  })
})
