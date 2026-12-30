import { forget, keep, readKeptData } from '@/shared/storage'

const PENDING_CODE = 'pending-code'
const LIFETIME_MS = 600_000

export type PendingCode = {
  readonly email: string
  readonly sentAt: number
  readonly membersOnly: boolean
  readonly screenKey: string | null
}

type KeptCode = Omit<PendingCode, 'membersOnly' | 'screenKey'> & {
  readonly membersOnly?: unknown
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
      screenKey: typeof kept.screenKey === 'string' ? kept.screenKey : null,
    }
  }
  forgetPendingCode()
  return null
}

export function keepPendingCode(
  email: string,
  membersOnly: boolean,
  screenKey: string,
): PendingCode {
  const pending = { email, sentAt: Date.now(), membersOnly, screenKey }
  keep(PENDING_CODE, JSON.stringify(pending))
  return pending
}

export const forgetPendingCode = () => forget(PENDING_CODE)
