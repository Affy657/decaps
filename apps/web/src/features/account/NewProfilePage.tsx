import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { BadgeColor } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { PATHS } from '@/shared/paths'
import { AdultCheck } from './AdultCheck'
import { BadgeChoice } from './BadgeChoice'
import { ProfileFormScreen } from './ProfileFormScreen'
import { useCreateProfile } from './useProfile'
import { UsernameField } from './UsernameField'
import { isAboutUsername } from './usernameProblem'

const isSignUpExpired = (error: Error | null) =>
  error instanceof ApiError && error.code === 'signUpExpired'

export function NewProfilePage() {
  const texts = useTexts()
  const navigate = useNavigate()
  const creation = useCreateProfile()
  const [username, setUsername] = useState('')
  const [badgeColor, setBadgeColor] = useState<BadgeColor>('black')
  const [adultConfirmed, setAdultConfirmed] = useState(false)

  const confirmAdult = (confirmed: boolean) => {
    if (creation.isPending) return
    setAdultConfirmed(confirmed)
    creation.reset()
  }
  const create = () => {
    if (creation.isPending) return
    creation.mutate({
      username: username.trim(),
      badgeColor,
      language: texts.memberLanguage,
      adultConfirmed,
    })
  }

  return (
    <ProfileFormScreen
      title={texts.newProfile.title}
      username={username}
      badgeColor={badgeColor}
      onBack={() => void navigate(PATHS.home)}
      onSubmit={create}
    >
      <UsernameField value={username} error={creation.error} onChange={setUsername} />
      <BadgeChoice value={badgeColor} onChange={setBadgeColor} />
      <AdultCheck checked={adultConfirmed} onChange={confirmAdult} />
      <Problem error={isAboutUsername(creation.error) ? null : creation.error} />
      {isSignUpExpired(creation.error) ? (
        <ButtonLink to={PATHS.signIn}>{texts.signIn.newCode}</ButtonLink>
      ) : (
        <Button type="submit" fullWidth loading={creation.isPending}>
          {texts.newProfile.create}
        </Button>
      )}
    </ProfileFormScreen>
  )
}
