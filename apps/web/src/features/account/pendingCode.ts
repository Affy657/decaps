import { forget, keep, readKept } from '@/shared/storage'

const PENDING_CODE = 'pending-code'
const LIFETIME_MS = 600_000

export type PendingCode = {
  readonly email: string
  readonly sentAt: number
  readonly membersOnly: boolean
}

type KeptCode = Omit<PendingCode, 'membersOnly'> & {
  readonly membersOnly?: unknown
}

function isKeptCode(value: unknown): value is KeptCode {
  if (typeof value !== 'object' || value === null) return false
  if (!('email' in value) || !('sentAt' in value)) return false
  return typeof value.email === 'string' && typeof value.sentAt === 'number'
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function readPendingCode(): PendingCode | null {
  const kept = parse(readKept(PENDING_CODE) ?? 'null')
  if (isKeptCode(kept) && Date.now() - kept.sentAt <= LIFETIME_MS) {
    return { email: kept.email, sentAt: kept.sentAt, membersOnly: kept.membersOnly === true }
  }
  forgetPendingCode()
  return null
}

export function keepPendingCode(email: string, membersOnly: boolean): PendingCode {
  const pending = { email, sentAt: Date.now(), membersOnly }
  keep(PENDING_CODE, JSON.stringify(pending))
  return pending
}

export const forgetPendingCode = () => forget(PENDING_CODE)
