import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { readInvitation } from './invitation'

export function NoAccountLink() {
  const { signIn } = useTexts()
  if (readInvitation() !== null) return null
  return (
    <ButtonLink to={PATHS.invitation} variant="ghost" fullWidth>
      {signIn.noAccount}
    </ButtonLink>
  )
}
