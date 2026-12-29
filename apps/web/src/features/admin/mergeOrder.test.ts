import { describe, expect, it } from 'vitest'
import { mergeOrder, screensToLeave } from './mergeOrder'
import { entryWith } from './testReviews'

const popular = entryWith({ id: 'popular', memberCount: 9 })
const rare = entryWith({ id: 'rare', memberCount: 2 })
const toCheck = entryWith({ id: 'to-check', memberCount: 12, toCheck: true })

describe('mergeOrder', () => {
  it('keeps the beer that most members have', () => {
    expect(mergeOrder(rare, popular)).toEqual({ kept: popular, duplicate: rare })
    expect(mergeOrder(popular, rare)).toEqual({ kept: popular, duplicate: rare })
  })

  it('never keeps a beer still to check, however many members have it', () => {
    expect(mergeOrder(toCheck, rare)).toEqual({ kept: rare, duplicate: toCheck })
    expect(mergeOrder(rare, toCheck)).toEqual({ kept: rare, duplicate: toCheck })
  })
})

describe('screensToLeave', () => {
  it.each([
    { start: 'beer', isFirstGone: false, count: 2, end: 'the page of the beer that is kept' },
    { start: 'beer', isFirstGone: true, count: 3, end: 'the page behind the beer that is gone' },
    { start: 'nothing', isFirstGone: false, count: 3, end: 'the page behind both choices' },
    { start: 'nothing', isFirstGone: true, count: 3, end: 'the page behind both choices' },
    { start: 'lookAlike', isFirstGone: false, count: 1, end: 'the review of the beer' },
    { start: 'lookAlike', isFirstGone: true, count: 2, end: 'the page behind that review' },
  ] as const)('returns to $end, from $start', ({ start, isFirstGone, count }) => {
    expect(screensToLeave({ start, isFirstGone })).toBe(count)
  })
})
