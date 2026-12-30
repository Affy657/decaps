import type { NotificationKind } from '@/shared/api/client'

export const FRIEND_KINDS: readonly NotificationKind[] = [
  'newFollower',
  'cheerReceived',
  'beerReceived',
  'beerTasted',
]

export const ADDITION_KINDS: readonly NotificationKind[] = [
  'additionApproved',
  'photoApproved',
  'changeApproved',
]
