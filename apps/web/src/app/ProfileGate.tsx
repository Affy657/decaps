import type { ReactElement } from 'react'
import { useProfile } from '@/features/account/useProfile'
import type { Profile } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './pages/FullPage.module.css'
import { LoadingPage } from './pages/LoadingPage'

function Unreachable({ onRetry }: { readonly onRetry: () => void }) {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen
        tone="error"
        title={texts.scan.serverDown}
        description={texts.common.unreachable}
        picture={<Cap tone="red">{texts.common.appName}</Cap>}
      >
        <Button fullWidth onClick={onRetry}>
          {texts.common.retry}
        </Button>
      </MessageScreen>
    </main>
  )
}

type ProfileGateProps = {
  readonly children: (profile: Profile | null) => ReactElement
}

export function ProfileGate({ children }: ProfileGateProps) {
  const { data: profile, isError, isPaused, refetch } = useProfile()
  if (!profile && (isError || isPaused)) return <Unreachable onRetry={() => void refetch()} />
  if (profile === undefined) return <LoadingPage />
  return children(profile)
}
