import { useState, type SubmitEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { ArrivalScreen } from './ArrivalScreen'
import styles from './form.module.css'
import { isRefusedByGoogle } from './googleSignIn'
import { invitationPathIn } from './invitationLink'
import { withAccount } from './knownAccount'

export function InvitationPage() {
  const { invitation, home } = useTexts()
  const navigate = useNavigate()
  const [address] = useSearchParams()
  const [link, setLink] = useState('')
  const [isWrong, setIsWrong] = useState(false)

  const change = (text: string) => {
    setLink(text)
    setIsWrong(false)
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    const path = invitationPathIn(link)
    if (path === null) setIsWrong(true)
    else void navigate(path)
  }

  return (
    <ArrivalScreen
      refused
      title={invitation.missing}
      description={isRefusedByGoogle(address) ? invitation.noAccount : invitation.needed}
      onBack={() => void navigate(PATHS.home)}
    >
      <form className={styles.form} noValidate onSubmit={submit}>
        <Field label={invitation.link} error={isWrong ? invitation.wrongLink : undefined}>
          {(control) => (
            <input
              {...control}
              type="url"
              name="invitation"
              autoComplete="off"
              placeholder={invitation.linkExample(window.location.origin)}
              value={link}
              onChange={(event) => change(event.target.value)}
            />
          )}
        </Field>
        <Button type="submit" fullWidth>
          {invitation.follow}
        </Button>
        <ButtonLink to={withAccount(PATHS.home)} variant="ghost">
          {home.haveAccount}
        </ButtonLink>
      </form>
    </ArrivalScreen>
  )
}
