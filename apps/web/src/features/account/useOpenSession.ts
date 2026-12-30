import { useMutation } from '@tanstack/react-query'
import { openSession, type CodeEntry } from './accountApi'
import { expectPasskeyOffer } from './passkeyOffer'
import { forgetPendingCode } from './pendingCode'
import { forgetSignUp, keepSignUp } from './signUp'
import { useWelcomeMember } from './useProfile'

export function useOpenSession() {
  const welcomeMember = useWelcomeMember()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (entry: CodeEntry) => {
      const isProfileNeeded = await openSession(entry)
      forgetPendingCode()
      if (isProfileNeeded) {
        keepSignUp()
        return true
      }
      forgetSignUp()
      expectPasskeyOffer()
      await welcomeMember()
      return false
    },
  })
}
