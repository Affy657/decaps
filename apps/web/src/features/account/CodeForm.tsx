import { useState, type SubmitEvent } from 'react'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import styles from './form.module.css'
import { InvitationReminder } from './InvitationReminder'
import { useSecondsUntil } from '@/shared/useSecondsUntil'

const CODE_LENGTH = 6
const RESEND_PAUSE_MS = 30_000
const NOT_DIGITS = /\D/g

type Request = { readonly isPending: boolean; readonly error: Error | null }

type CodeFormProps = {
  readonly sentAt: number
  readonly isResent: boolean
  readonly opening: Request
  readonly sending: Request
  readonly onOpen: (code: string) => void
  readonly onResend: () => void
  readonly onChangeEmail: () => void
}

export function CodeForm({
  sentAt,
  isResent,
  opening,
  sending,
  onOpen,
  onResend,
  onChangeEmail,
}: CodeFormProps) {
  const texts = useTexts()
  const [code, setCode] = useState('')
  const pause = useSecondsUntil(sentAt + RESEND_PAUSE_MS)

  const open = (digits: string) => {
    if (!opening.isPending && !sending.isPending) onOpen(digits)
  }
  const type = (text: string) => {
    const digits = text.replaceAll(NOT_DIGITS, '').slice(0, CODE_LENGTH)
    setCode(digits)
    if (digits.length === CODE_LENGTH && digits !== code) open(digits)
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    open(code)
  }

  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <Field
        label={texts.signIn.code}
        hint={isResent ? texts.signIn.resent : undefined}
        error={problemText(opening.error, texts)}
      >
        {(control) => (
          <input
            {...control}
            ref={isResent ? focusOnMount : undefined}
            type="text"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => type(event.target.value)}
          />
        )}
      </Field>
      <Problem error={sending.error} />
      <Button type="submit" fullWidth loading={opening.isPending}>
        {texts.signIn.openSession}
      </Button>
      <div className={styles.links}>
        <Button
          variant="ghost"
          disabled={pause > 0 || opening.isPending}
          loading={sending.isPending}
          onClick={onResend}
        >
          {pause > 0 ? texts.signIn.resendIn(pause) : texts.signIn.resend}
        </Button>
        <Button variant="ghost" onClick={onChangeEmail}>
          {texts.signIn.changeEmail}
        </Button>
      </div>
      <InvitationReminder />
    </form>
  )
}
