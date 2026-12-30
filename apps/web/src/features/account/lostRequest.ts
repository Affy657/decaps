import { isFlag, isNumber, isText, objectOf } from '@/shared/guards'
import { forget, keep, readKeptData } from '@/shared/storage'

const LOST_REQUEST = 'lost-code-request'
const LIFETIME_MS = 60 * 1000

type Asked = { readonly email: string; readonly isInvited: boolean }
type LostRequest = Asked & { readonly screenKey: string; readonly sentAt: number }

const isLostRequest = objectOf<LostRequest>({
  email: isText,
  isInvited: isFlag,
  screenKey: isText,
  sentAt: isNumber,
})

export function readLostRequest({ email, isInvited }: Asked): LostRequest | null {
  const kept = readKeptData(LOST_REQUEST)
  if (!isLostRequest(kept) || Date.now() - kept.sentAt > LIFETIME_MS) return null
  return kept.email === email && kept.isInvited === isInvited ? kept : null
}

export const keepLostRequest = (request: Omit<LostRequest, 'sentAt'>) =>
  keep(LOST_REQUEST, JSON.stringify({ ...request, sentAt: Date.now() }))

export const forgetLostRequest = () => forget(LOST_REQUEST)
