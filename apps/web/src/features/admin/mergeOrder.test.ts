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
  it('returns to the page of the beer that is kept', () => {
    expect(screensToLeave({ isFromHere: false, isFirstGone: false })).toBe(2)
  })

  it('leaves the page of the beer that is gone', () => {
    expect(screensToLeave({ isFromHere: false, isFirstGone: true })).toBe(3)
  })

  it.each([true, false])('leaves both choices when they were made here (%s)', (isFirstGone) => {
    expect(screensToLeave({ isFromHere: true, isFirstGone })).toBe(3)
  })
})
