import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { keepAskedPage } from '@/features/account/inviter'
import { isPasskeyOfferDue } from '@/features/account/passkeyOffer'
import { readPendingCode } from '@/features/account/pendingCode'
import { useKeepNotifications } from '@/features/account/useNotifications'
import { isSigningUp } from '@/features/account/signUp'
import { StrikeWarning } from '@/features/strikes/StrikeWarning'
import { SuspendedPage } from '@/features/strikes/SuspendedPage'
import { useHasReadEveryStrike } from '@/features/strikes/useStrikes'
import { PATHS } from '@/shared/paths'
import { isWelcomeTourDue } from '@/shared/welcomeTour'
import { FirstOpening } from './FirstOpening'
import { ProfileGate } from './ProfileGate'

const PasskeyOfferSheet = lazy<ComponentType>(async () => {
  try {
    return { default: (await import('@/features/account/signInPages')).PasskeyOfferSheet }
  } catch {
    return { default: () => null }
  }
})

function whereTheyStopped(): string {
  if (isSigningUp()) return PATHS.newProfile
  return readPendingCode() === null ? PATHS.home : PATHS.code
}

function WayToSignIn() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    if (pathname === PATHS.connectAssistant) keepAskedPage(pathname + search)
  }, [pathname, search])
  return <Navigate to={whereTheyStopped()} replace />
}

function SuspendedPages({ deletionAt }: { readonly deletionAt: string }) {
  const { pathname } = useLocation()
  return pathname === PATHS.feedback ? <Outlet /> : <SuspendedPage deletionAt={deletionAt} />
}

function PasskeyOfferOnce() {
  const isDue = useMemo(() => isPasskeyOfferDue(), [])
  const isFree = useHasReadEveryStrike()
  return (
    isDue &&
    isFree && (
      <Suspense>
        <PasskeyOfferSheet />
      </Suspense>
    )
  )
}

function MemberPages() {
  useKeepNotifications()
  const [isTouring, setIsTouring] = useState(isWelcomeTourDue)
  if (isTouring) return <FirstOpening onLeave={() => setIsTouring(false)} />
  return (
    <>
      <Outlet />
      <StrikeWarning />
      <PasskeyOfferOnce />
    </>
  )
}

export function MemberRoute() {
  return (
    <ProfileGate>
      {(profile) => {
        if (profile === null) return <WayToSignIn />
        const { deletionAt } = profile
        return typeof deletionAt === 'string' ? (
          <SuspendedPages deletionAt={deletionAt} />
        ) : (
          <MemberPages />
        )
      }}
    </ProfileGate>
  )
}
