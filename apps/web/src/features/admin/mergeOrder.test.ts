import { describe, expect, it } from 'vitest'
import { mergeOrder } from './mergeOrder'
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
