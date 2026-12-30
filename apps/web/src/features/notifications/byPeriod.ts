import type { ReceivedNotification } from '@/shared/api/client'
import { daysBetween, isWithinAWeek } from '@/shared/i18n/days'

type Period = 'today' | 'yesterday' | 'thisWeek' | 'earlier'

type PeriodGroup = {
  readonly period: Period
  readonly notifications: readonly ReceivedNotification[]
}

const PERIODS: readonly Period[] = ['today', 'yesterday', 'thisWeek', 'earlier']

function periodOf(date: Date, now: Date): Period {
  const daysAgo = daysBetween(date, now)
  if (daysAgo <= 0) return 'today'
  if (daysAgo === 1) return 'yesterday'
  return isWithinAWeek(date, now) ? 'thisWeek' : 'earlier'
}

export function byPeriod(
  notifications: readonly ReceivedNotification[],
  now: Date,
): readonly PeriodGroup[] {
  return PERIODS.map((period) => ({
    period,
    notifications: notifications.filter(
      ({ receivedAt }) => periodOf(new Date(receivedAt), now) === period,
    ),
  })).filter((group) => group.notifications.length > 0)
}
