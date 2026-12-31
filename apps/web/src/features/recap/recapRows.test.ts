import { describe, expect, it } from 'vitest'
import { received } from '@/features/notifications/testNotifications'
import { latestOf, rowsOf } from './recapRows'
import { approval, recapWith } from './testRecap'

describe('rowsOf', () => {
  it('keeps what gave experience apart from what the friends did', () => {
    const follower = received('newFollower')
    const gain = approval('gain')
    expect(rowsOf(recapWith({ notifications: [follower, gain] }))).toEqual({
      gains: [gain],
      otherGains: 0,
      otherExperience: 0,
      friends: [follower],
      otherFriends: 0,
    })
  })

  it('sums up what does not fit', () => {
    const gains = ['a', 'b', 'c', 'd', 'e'].map((id) => approval(id, 10))
    const friends = ['f', 'g', 'h'].map((id) => received('beerTasted', { id }))
    const rows = rowsOf(recapWith({ notifications: [...gains, ...friends] }))
    expect(rows.gains).toHaveLength(3)
    expect(rows).toMatchObject({ otherGains: 2, otherExperience: 20, otherFriends: 1 })
    expect(rows.friends).toHaveLength(2)
  })
})

describe('latestOf', () => {
  it('gives the date of the newest one', () => {
    const newest = received('newFollower', { receivedAt: '2026-12-30T12:00:00Z' })
    expect(latestOf(recapWith({ notifications: [newest, approval('older')] }))).toBe(
      '2026-12-30T12:00:00Z',
    )
    expect(latestOf(recapWith({ notifications: [] }))).toBeNull()
  })
})
