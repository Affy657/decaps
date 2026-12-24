import type { ReactElement } from 'react'
import { useProfile } from '@/features/account/useProfile'
import { OutageScreen } from '@/features/outage/OutageScreen'
import type { Profile } from '@/shared/api/client'
import { problemOf } from '@/shared/api/problem'
import styles from './pages/FullPage.module.css'
import { LoadingPage } from './pages/LoadingPage'

type ProfileGateProps = {
  readonly children: (profile: Profile | null) => ReactElement
}

export function ProfileGate({ children }: ProfileGateProps) {
  const { data: profile, error, isPaused, refetch } = useProfile()
  const problem = problemOf(error, isPaused)
  if (!profile && problem !== null) {
    return (
      <main className={styles.page}>
        <OutageScreen problem={problem} onRetry={() => void refetch()} />
      </main>
    )
  }
  if (profile === undefined) return <LoadingPage />
  return children(profile)
}
