import { useMutation } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/errors'
import { useTexts } from '@/shared/i18n/useTexts'
import { sendCode } from './accountApi'
import { readInvitation } from './invitation'
import { forgetLostRequest, keepLostRequest, readLostRequest } from './lostRequest'
import { keepPendingCode, readPendingCode, type PendingCode } from './pendingCode'
import { createScreenKey, hashScreenKey } from './screenKey'

const isSentAlready = (error: unknown) => error instanceof ApiError && error.code === 'tooManyCodes'

export function useSendCode() {
  const { memberLanguage: language } = useTexts()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (email: string): Promise<PendingCode> => {
      const invitation = readInvitation()
      const asked = { email, isInvited: invitation !== null }
      const lost = readLostRequest(asked)
      const screenKey = readPendingCode()?.screenKey ?? lost?.screenKey ?? createScreenKey()
      const sent = { ...asked, screenKey }
      const screen = await hashScreenKey(screenKey)
      keepLostRequest(sent)
      try {
        const membersOnly = await sendCode({ email, language, invitation, screen })
        forgetLostRequest()
        return keepPendingCode({ ...sent, membersOnly })
      } catch (error) {
        if (error instanceof ApiError) forgetLostRequest()
        if (lost !== null && isSentAlready(error)) {
          return keepPendingCode({ ...sent, membersOnly: false })
        }
        throw error
      }
    },
  })
}
