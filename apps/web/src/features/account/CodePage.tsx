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
  const { email, sentAt, membersOnly, screenKey } = sending.data ?? pending
  const expired = isExpired(opening.error)
  const invitedText = membersOnly ? texts.signIn.codeTextMembersOnly : texts.signIn.codeText
  const codeText = readInvitation() === null ? texts.signIn.codeTextIfMember : invitedText

  const changeEmail = () => {
    if (expired) forgetPendingCode()
    void navigate(PATHS.signIn, { replace: true })
  }
  const leave = () => {
    forgetPendingCode()
    void navigate(PATHS.home, { replace: true })
  }
  const resend = () => sending.mutate(email, { onSuccess: () => opening.reset() })
  const open = (code: string) =>
    opening.mutate(
      { email, code, screenKey },
      {
        onSuccess: (isProfileNeeded) => {
          if (isProfileNeeded) void navigate(PATHS.newProfile, { replace: true })
        },
      },
    )

  return (
    <ArrivalScreen
      title={expired ? texts.signIn.expiredTitle : texts.signIn.codeTitle}
      description={expired ? undefined : codeText(email)}
      expired={expired}
      onBack={changeEmail}
    >
      {expired ? (
        <ExpiredCode sending={sending} onResend={resend} onLeave={leave} />
      ) : (
        <CodeForm
          key={sentAt}
          sentAt={sentAt}
          isResent={sending.data !== undefined}
          opening={opening}
          sending={sending}
          onOpen={open}
          onResend={resend}
          onChangeEmail={changeEmail}
        />
      )}
    </ArrivalScreen>
  )
}

export function CodePage() {
  return <CodeEntry pending={useLoaderData<PendingCode>()} />
}
