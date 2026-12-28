import { LogOut, ShieldAlert } from 'lucide-react'
import { DeleteAccount } from '@/features/account/DeleteAccount'
import { Problem } from '@/features/account/Problem'
import { useSignOut } from '@/features/account/useProfile'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './SuspendedPage.module.css'
import { useSuspendingStrike } from './useStrikes'

export function SuspendedPage({ deletionAt }: { readonly deletionAt: string }) {
  const { settings, strikes } = useTexts()
  const strike = useSuspendingStrike()
  const signingOut = useSignOut()
  return (
    <main className={styles.page}>
      <MessageScreen
        title={strikes.suspendedTitle}
        titleRef={focusOnMount}
        picture={
          <Cap tone="red">
            <ShieldAlert className={styles.shield} aria-hidden="true" />
          </Cap>
        }
      >
        {strike !== undefined && (
          <p className={styles.reason}>
            {strikes.about(strikes.reasons[strike.reason], strike.beerName)}
          </p>
        )}
        <p>{strikes.suspended(new Date(deletionAt))}</p>
        <Problem error={signingOut.error} />
        <ButtonLink to={PATHS.feedback}>{strikes.write}</ButtonLink>
        <Button
          variant="secondary"
          fullWidth
          loading={signingOut.isPending}
          onClick={() => signingOut.mutate()}
        >
          <LogOut className={styles.icon} aria-hidden="true" />
          {settings.signOut}
        </Button>
        <DeleteAccount />
      </MessageScreen>
    </main>
  )
}
