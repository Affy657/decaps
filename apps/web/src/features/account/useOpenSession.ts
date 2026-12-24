import { useMutation } from '@tanstack/react-query'
import { openSession } from './accountApi'
import { forgetPendingCode } from './pendingCode'
import { keepSignUp } from './signUp'
import { useWelcomeMember } from './useProfile'

type CodeEntry = { readonly email: string; readonly code: string }

export function useOpenSession() {
  const welcomeMember = useWelcomeMember()
  return useMutation({
    networkMode: 'always',
    mutationFn: async ({ email, code }: CodeEntry) => {
      const isProfileNeeded = await openSession(email, code)
      forgetPendingCode()
      if (isProfileNeeded) keepSignUp()
      else await welcomeMember()
      return isProfileNeeded
    },
  })
}
