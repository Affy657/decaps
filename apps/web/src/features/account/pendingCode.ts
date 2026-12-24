import { forget, keep, readKept } from '@/shared/storage'

const PENDING_CODE = 'pending-code'
const LIFETIME_MS = 600_000

export type PendingCode = {
  readonly email: string
  readonly sentAt: number
}

function isPendingCode(value: unknown): value is PendingCode {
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
  const pending = parse(readKept(PENDING_CODE) ?? 'null')
  if (isPendingCode(pending) && Date.now() - pending.sentAt <= LIFETIME_MS) return pending
  forgetPendingCode()
  return null
}

export function keepPendingCode(email: string): PendingCode {
  const pending = { email, sentAt: Date.now() }
  keep(PENDING_CODE, JSON.stringify(pending))
  return pending
}

export const forgetPendingCode = () => forget(PENDING_CODE)
