import { lazy, Suspense } from 'react'
import { useKnownProfile } from '@/features/account/useProfile'

const TestButton = lazy(async () => ({ default: (await import('./TestButton')).TestButton }))

export function SimulationButton() {
  const profile = useKnownProfile()
  if (profile?.isAdmin !== true) return null
  return (
    <Suspense fallback={null}>
      <TestButton profile={profile} />
    </Suspense>
  )
}
