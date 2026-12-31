import { lazy, Suspense } from 'react'
import { useKnownProfile } from '@/features/account/useProfile'

const TestButton =
  import.meta.env.MODE === 'production'
    ? null
    : lazy(async () => ({ default: (await import('./TestButton')).TestButton }))

export function SimulationButton() {
  const profile = useKnownProfile()
  if (TestButton === null || profile?.isAdmin !== true) return null
  return (
    <Suspense fallback={null}>
      <TestButton profile={profile} />
    </Suspense>
  )
}
