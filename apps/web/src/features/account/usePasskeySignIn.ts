import { useMutation } from '@tanstack/react-query'
import { forgetPendingCode } from './pendingCode'
import { forgetSignUp } from './signUp'
import { useWelcomeMember } from './useProfile'

export function usePasskeySignIn() {
  const welcomeMember = useWelcomeMember()
  return useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const { signInWithPasskey } = await import('./passkeys')
      if (!(await signInWithPasskey())) return
      forgetPendingCode()
      forgetSignUp()
      await welcomeMember()
    },
  })
}
