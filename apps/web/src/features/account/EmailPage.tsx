import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { ArrivalScreen } from './ArrivalScreen'
import styles from './form.module.css'
import { InvitationReminder } from './InvitationReminder'
import { useSendCode } from './useSendCode'

export function EmailPage() {
  const texts = useTexts()
  const navigate = useNavigate()
  const sending = useSendCode()
  const [email, setEmail] = useState('')

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (sending.isPending) return
    sending.mutate(email.trim(), { onSuccess: () => void navigate(PATHS.code) })
  }

  return (
    <ArrivalScreen
      title={texts.signIn.emailTitle}
      description={texts.signIn.emailText}
      onBack={() => void navigate(PATHS.home)}
    >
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
        <InvitationReminder />
      </form>
    </ArrivalScreen>
  )
}
