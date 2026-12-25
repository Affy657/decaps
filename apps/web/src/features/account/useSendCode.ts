import { useMutation } from '@tanstack/react-query'
import { useTexts } from '@/shared/i18n/useTexts'
import { sendCode } from './accountApi'
import { readInvitation } from './invitation'
import { keepPendingCode } from './pendingCode'

export function useSendCode() {
  const { memberLanguage } = useTexts()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (email: string) => {
      const membersOnly = await sendCode(email, memberLanguage, readInvitation())
      return keepPendingCode(email, membersOnly)
    },
  })
}
