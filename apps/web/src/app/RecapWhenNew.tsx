import { lazy, Suspense, useMemo, useState, type ComponentType } from 'react'
import { useLocation } from 'react-router'
import { isInstallationOfferDue } from '@/features/account/installationOffer'
import { isPasskeyOfferDue } from '@/features/account/passkeyOffer'
import { useNewNotifications } from '@/features/notifications/useReceivedNotifications'
import { useHasReadEveryStrike } from '@/features/strikes/useStrikes'
import { PATHS } from '@/shared/paths'

const OPENED_FROM: ReadonlySet<string> = new Set([
  PATHS.collection,
  PATHS.series,
  PATHS.friends,
  PATHS.profile,
])

type RecapProps = { readonly isDue: boolean }

const Recap = lazy<ComponentType<RecapProps>>(async () => {
  try {
    return { default: (await import('@/features/recap/RecapOnce')).RecapOnce }
  } catch {
    return { default: () => null }
  }
})

function useIsRecapDue(): boolean {
  const { pathname } = useLocation()
  const hasOffer = useMemo(() => isInstallationOfferDue() || isPasskeyOfferDue(), [])
  const hasReadEveryStrike = useHasReadEveryStrike()
  const hasNews = useNewNotifications() > 0
  return hasNews && hasReadEveryStrike && !hasOffer && OPENED_FROM.has(pathname)
}

export function RecapWhenNew() {
  const isDue = useIsRecapDue()
  const [wasDue, setWasDue] = useState(isDue)
  if (isDue && !wasDue) setWasDue(true)
  return (
    wasDue && (
      <Suspense>
        <Recap isDue={isDue} />
      </Suspense>
    )
  )
}
