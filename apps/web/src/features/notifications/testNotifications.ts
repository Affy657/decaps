import type { NotificationKind, ReceivedNotification } from '@/shared/api/client'

const LUCAS = { username: 'Lucas', badgeColor: 'green', tier: 'emerald', photo: null } as const
const PIPEAU = {
  id: 'pipeau',
  name: 'Pipeau',
  isToFind: false,
  color: 'amber',
  format: 'bottle33',
  catalogPhoto: null,
} as const

const APPROVALS: ReadonlySet<NotificationKind> = new Set([
  'additionApproved',
  'photoApproved',
  'changeApproved',
])

export const received = (
  kind: NotificationKind,
  facts: Partial<ReceivedNotification> = {},
): ReceivedNotification => ({
  id: kind,
  kind,
  sender: APPROVALS.has(kind) ? null : LUCAS,
  beer: kind === 'newFollower' ? null : PIPEAU,
  receivedAt: '2026-12-24T12:00:00Z',
  isNew: false,
  earnedExperience: APPROVALS.has(kind) ? 5 : 0,
  ...facts,
})
