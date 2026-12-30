import { describe, expect, it } from 'vitest'
import { byPeriod } from './byPeriod'
import { received } from './testNotifications'

const NOW = new Date('2026-12-24T09:00:00')
const at = (id: string, day: string) =>
  received('newFollower', { id, receivedAt: new Date(day).toISOString() })

describe('byPeriod', () => {
  it('gathers the notifications of the same moment, in the order they came', () => {
    const groups = byPeriod(
      [
        at('ahead', '2026-12-24T09:01:00'),
        at('morning', '2026-12-24T00:10:00'),
        at('last night', '2026-12-23T23:50:00'),
        at('tuesday', '2026-12-22T12:00:00'),
        at('friday', '2026-12-18T12:00:00'),
        at('last thursday', '2026-12-17T12:00:00'),
      ],
      NOW,
    )
    expect(
      groups.map(({ period, notifications }) => [period, notifications.map(({ id }) => id)]),
    ).toEqual([
      ['today', ['ahead', 'morning']],
      ['yesterday', ['last night']],
      ['thisWeek', ['tuesday', 'friday']],
      ['earlier', ['last thursday']],
    ])
  })

  it('names no moment without a notification', () => {
    expect(byPeriod([], NOW)).toEqual([])
  })
})
