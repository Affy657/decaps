import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { ArrivalScreen } from './ArrivalScreen'
import styles from './form.module.css'
import { readInvitation } from './invitation'
import { withAccount } from './knownAccount'
import { NoAccountLink } from './NoAccountLink'
import { readPendingCode } from './pendingCode'
import { useSendCode } from './useSendCode'

function isWaitingFor(email: string): boolean {
  const pending = readPendingCode()
  return (
    pending?.email.toLowerCase() === email.toLowerCase() &&
    pending.isInvited === (readInvitation() !== null)
  )
}

export function EmailPage() {
  const texts = useTexts()
  const navigate = useNavigate()
  const sending = useSendCode()
  const [email, setEmail] = useState('')

  const goBack = () => void navigate(withAccount(PATHS.home))
  const enterCode = () => void navigate(PATHS.code)
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (sending.isPending) return
    const typed = email.trim()
    if (isWaitingFor(typed)) enterCode()
    else sending.mutate(typed, { onSuccess: enterCode })
  }

  return (
    <ArrivalScreen title={texts.signIn.emailTitle} onBack={goBack}>
      <form className={styles.form} noValidate onSubmit={submit}>
        <Field label={texts.signIn.email} error={problemText(sending.error, texts)}>
          {(control) => (
            <input
              {...control}
              type="email"
              name="email"
              autoComplete="email"
              placeholder={texts.signIn.emailExample}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          )}
        </Field>
        <Button type="submit" fullWidth loading={sending.isPending}>
          {texts.signIn.sendCode}
        </Button>
        <NoAccountLink />
      </form>
    </ArrivalScreen>
  )
}
