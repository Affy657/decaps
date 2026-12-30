import { useMutation } from '@tanstack/react-query'
import { useTexts } from '@/shared/i18n/useTexts'
import { sendCode } from './accountApi'
import { readInvitation } from './invitation'
import { keepPendingCode, readPendingCode } from './pendingCode'
import { createScreenKey, hashScreenKey } from './screenKey'

export function useSendCode() {
  const { memberLanguage } = useTexts()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (email: string) => {
      const screenKey = readPendingCode()?.screenKey ?? createScreenKey()
      const membersOnly = await sendCode({
        email,
        language: memberLanguage,
        invitation: readInvitation(),
        screen: await hashScreenKey(screenKey),
      })
      return keepPendingCode(email, membersOnly, screenKey)
    },
  })
}
