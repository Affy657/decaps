import type { NotificationKind, Progress, Recap, ReceivedNotification } from '@/shared/api/client'
import { COLLECTION } from './sampleBeers'
import { received, written } from './sampleNotifications'

const APPROVALS: readonly NotificationKind[] = [
  'additionApproved',
  'photoApproved',
  'changeApproved',
]
const FROM_FRIENDS: readonly NotificationKind[] = ['newFollower', 'beerTasted', 'cheerReceived']

const MOST_FACTS = 400

const { progress } = COLLECTION

const progressAt = (level: number, facts: Partial<Progress> = {}): Progress => ({
  ...progress,
  level,
  tier: null,
  ...facts,
})

const several = (kinds: readonly NotificationKind[], count: number) =>
  Array.from({ length: count }, (_, place) =>
    received(kinds[place % kinds.length] ?? 'newFollower', place, place / 4),
  )

const placed = (notification: ReceivedNotification, place: number): ReceivedNotification => ({
  ...notification,
  id: `recap-${place}`,
  isNew: true,
})

const muchImproved = (kind: NotificationKind, place: number): ReceivedNotification => {
  const { earnedExperience, ...notification } = written(kind, place)
  return { ...notification, earnedExperience: earnedExperience * MOST_FACTS }
}

const recapOf = (
  notifications: Recap['notifications'],
  progressBefore: Progress,
  reached: Progress,
): Recap => ({
  notifications: notifications.map((notification, place) => placed(notification, place)),
  earnedExperience: notifications.reduce((total, gain) => total + gain.earnedExperience, 0),
  progressBefore,
  progress: reached,
})

export const NOTHING_NEW: Recap = recapOf([], progress, progress)

export const APPROVED_RECAP = recapOf(
  several(APPROVALS, 3),
  progressAt(4, { levelProgress: 0.2 }),
  progressAt(4, { levelProgress: 0.6, remainingExperience: 15 }),
)

export const LEVEL_RECAP = recapOf(
  several([...APPROVALS, 'newFollower'], 4),
  progressAt(4, { levelProgress: 0.7 }),
  progressAt(5, { levelProgress: 0.2, remainingExperience: 48, tier: 'copper' }),
)

export const LONG_ABSENCE_RECAP = recapOf(
  [...several(APPROVALS, 22), ...several(FROM_FRIENDS, 6)],
  progressAt(4, { levelProgress: 0.3 }),
  progressAt(7, { levelProgress: 0.5, remainingExperience: 40 }),
)

export const FRIENDS_RECAP = recapOf(several(FROM_FRIENDS, 2), progress, progress)

export const LONGEST_RECAP = recapOf(
  [...APPROVALS, ...APPROVALS, ...FROM_FRIENDS].map((kind, place) => muchImproved(kind, place)),
  progressAt(98, { levelProgress: 0.1 }),
  progressAt(100, { levelProgress: 0.9, remainingExperience: 12_345, tier: 'brewer' }),
)
