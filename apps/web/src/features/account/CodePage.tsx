import { useLoaderData, useNavigate } from 'react-router'
import { ApiError } from '@/shared/api/errors'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { ArrivalScreen } from './ArrivalScreen'
import { CodeForm } from './CodeForm'
import { ExpiredCode } from './ExpiredCode'
import { readInvitation } from './invitation'
import { forgetPendingCode, type PendingCode } from './pendingCode'
import { useOpenSession } from './useOpenSession'
import { useSendCode } from './useSendCode'

const isExpired = (error: Error | null) => error instanceof ApiError && error.code === 'expiredCode'

function CodeEntry({ pending }: { readonly pending: PendingCode }) {
  const texts = useTexts()
  const navigate = useNavigate()
  const sending = useSendCode()
  const opening = useOpenSession()
  const { email, sentAt } = sending.data ?? pending
  const expired = isExpired(opening.error)
  const codeText = readInvitation() === null ? texts.signIn.codeTextIfMember : texts.signIn.codeText

  const leaveTo = (path: string) => {
    forgetPendingCode()
    void navigate(path, { replace: true })
  }
  const resend = () => sending.mutate(email, { onSuccess: () => opening.reset() })
  const open = (code: string) =>
    opening.mutate(
      { email, code },
      {
        onSuccess: (isProfileNeeded) =>
          void navigate(isProfileNeeded ? PATHS.newProfile : PATHS.collection, { replace: true }),
      },
    )

  return (
    <ArrivalScreen
      title={expired ? texts.signIn.expiredTitle : texts.signIn.codeTitle}
      description={expired ? texts.signIn.expiredText : codeText(email)}
      expired={expired}
      onBack={() => leaveTo(PATHS.signIn)}
    >
      {expired ? (
        <ExpiredCode sending={sending} onResend={resend} onLeave={() => leaveTo(PATHS.home)} />
      ) : (
        <CodeForm
          key={sentAt}
          sentAt={sentAt}
          isResent={sending.data !== undefined}
          opening={opening}
          sending={sending}
          onOpen={open}
          onResend={resend}
          onChangeEmail={() => leaveTo(PATHS.signIn)}
        />
      )}
    </ArrivalScreen>
  )
}

export function CodePage() {
  return <CodeEntry pending={useLoaderData<PendingCode>()} />
}
