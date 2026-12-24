import { ChevronLeft } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import type { BadgeColor } from '@/shared/api/client'
import { ApiError, type ApiErrorCode } from '@/shared/api/errors'
import { problemText } from '@/shared/api/problem'
import { Badge } from '@/shared/components/Badge/Badge'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Field } from '@/shared/components/Field/Field'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { AdultCheck } from './AdultCheck'
import { BadgeChoice } from './BadgeChoice'
import styles from './NewProfilePage.module.css'
import { Problem } from './Problem'
import { useCreateProfile } from './useProfile'

const USERNAME_PROBLEMS: ReadonlySet<ApiErrorCode | null> = new Set([
  'invalidUsername',
  'usernameTaken',
])

const isAboutUsername = (error: Error | null) =>
  error instanceof ApiError && USERNAME_PROBLEMS.has(error.code)

const isSignUpExpired = (error: Error | null) =>
  error instanceof ApiError && error.code === 'signUpExpired'

export function NewProfilePage() {
  const texts = useTexts()
  const navigate = useNavigate()
  const creation = useCreateProfile()
  const [username, setUsername] = useState('')
  const [badgeColor, setBadgeColor] = useState<BadgeColor>('black')
  const [adultConfirmed, setAdultConfirmed] = useState(false)
  const usernameProblem = isAboutUsername(creation.error)

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (creation.isPending) return
    creation.mutate(
      { username: username.trim(), badgeColor, language: texts.memberLanguage, adultConfirmed },
      { onSuccess: () => void navigate(PATHS.collection, { replace: true }) },
    )
  }

  return (
    <main className={styles.page}>
      <PageHeader
        title={texts.newProfile.title}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={texts.common.back}
            variant="highlighted"
            onClick={() => void navigate(PATHS.home)}
          />
        }
      />
      <div className={styles.badge}>
        <Bubbles />
        <Badge color={badgeColor}>{username.trim() !== '' && initialOf(username)}</Badge>
      </div>
      <div className={styles.foam} data-surface="light">
        <FoamEdge />
        <form className={styles.form} noValidate onSubmit={submit}>
          <Field
            label={texts.newProfile.username}
            hint={texts.newProfile.usernameHint}
            error={usernameProblem ? problemText(creation.error, texts) : undefined}
          >
            {(control) => (
              <input
                {...control}
                type="text"
                name="username"
                autoComplete="username"
                autoCapitalize="words"
                spellCheck={false}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            )}
          </Field>
          <BadgeChoice value={badgeColor} onChange={setBadgeColor} />
          <AdultCheck checked={adultConfirmed} onChange={setAdultConfirmed} />
          <Problem error={usernameProblem ? null : creation.error} />
          {isSignUpExpired(creation.error) ? (
            <ButtonLink to={PATHS.signIn}>{texts.signIn.newCode}</ButtonLink>
          ) : (
            <Button type="submit" fullWidth loading={creation.isPending}>
              {texts.newProfile.create}
            </Button>
          )}
        </form>
      </div>
    </main>
  )
}
