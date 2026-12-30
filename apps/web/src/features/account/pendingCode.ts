import { forget, keep, readKeptData } from '@/shared/storage'
import { forgetLostRequest } from './lostRequest'

const PENDING_CODE = 'pending-code'
const LIFETIME_MS = 600_000

export type PendingCode = {
  readonly email: string
  readonly sentAt: number
  readonly membersOnly: boolean
  readonly isInvited: boolean
  readonly screenKey: string | null
}

type KeptCode = Pick<PendingCode, 'email' | 'sentAt'> & {
  readonly membersOnly?: unknown
  readonly isInvited?: unknown
  readonly screenKey?: unknown
}

function isKeptCode(value: unknown): value is KeptCode {
  if (typeof value !== 'object' || value === null) return false
  if (!('email' in value) || !('sentAt' in value)) return false
  return typeof value.email === 'string' && typeof value.sentAt === 'number'
}

export function readPendingCode(): PendingCode | null {
  const kept = readKeptData(PENDING_CODE)
  if (isKeptCode(kept) && Date.now() - kept.sentAt <= LIFETIME_MS) {
    return {
      email: kept.email,
      sentAt: kept.sentAt,
      membersOnly: kept.membersOnly === true,
      isInvited: kept.isInvited === true,
      screenKey: typeof kept.screenKey === 'string' ? kept.screenKey : null,
    }
  }
  forget(PENDING_CODE)
  return null
}

export function keepPendingCode(sent: Omit<PendingCode, 'sentAt'>): PendingCode {
  const pending = { ...sent, sentAt: Date.now() }
  keep(PENDING_CODE, JSON.stringify(pending))
  return pending
}

export function forgetPendingCode(): void {
  forget(PENDING_CODE)
  forgetLostRequest()
}
