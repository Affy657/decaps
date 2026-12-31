import { received } from '@/features/notifications/testNotifications'
import type { Progress, Recap } from '@/shared/api/client'

export const progressAt = (level: number, facts: Partial<Progress> = {}): Progress => ({
  experience: 100,
  level,
  levelProgress: 0.5,
  remainingExperience: 40,
  tier: null,
  ...facts,
})

export const approval = (id: string, earnedExperience = 5) =>
  received('additionApproved', { id, earnedExperience, isNew: true })

export const recapWith = (facts: Partial<Recap> = {}): Recap => ({
  notifications: [approval('first')],
  earnedExperience: 5,
  progressBefore: progressAt(4, { levelProgress: 0.4 }),
  progress: progressAt(4),
  ...facts,
})
