import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { isInstallationOfferDue } from '@/features/account/installationOffer'
import { keepAskedPage } from '@/features/account/inviter'
import { isPasskeyOfferDue } from '@/features/account/passkeyOffer'
import { readPendingCode } from '@/features/account/pendingCode'
import { useKeepNotifications } from '@/features/account/useNotifications'
import type * as signInPages from '@/features/account/signInPages'
import { isSigningUp } from '@/features/account/signUp'
import { StrikeWarning } from '@/features/strikes/StrikeWarning'
import { SuspendedPage } from '@/features/strikes/SuspendedPage'
import { useHasReadEveryStrike } from '@/features/strikes/useStrikes'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { PATHS } from '@/shared/paths'
import { isWelcomeTourDue } from '@/shared/welcomeTour'
import { FirstOpening } from './FirstOpening'
import { ProfileGate } from './ProfileGate'
import { RecapWhenNew } from './RecapWhenNew'
import { useOpeningWindow } from './useOpeningWindow'

type SignInPages = typeof signInPages

const offerFrom = (pick: (pages: SignInPages) => ComponentType) =>
  lazy(async () => {
    try {
      return { default: pick(await import('@/features/account/signInPages')) }
    } catch {
      return { default: () => null }
    }
  })

const InstallationOffer = offerFrom((pages) => pages.InstallationOffer)
const PasskeyOfferSheet = offerFrom((pages) => pages.PasskeyOfferSheet)

function whereTheyStopped(): string {
  if (readPendingCode() !== null) return PATHS.code
  return isSigningUp() ? PATHS.newProfile : PATHS.home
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

function OneOffer() {
  const { pathname } = useLocation()
  const isInstallationDue = useMemo(() => isInstallationOfferDue(), [])
  const isPasskeyDue = useMemo(() => isPasskeyOfferDue(), [])
  const isFree = useHasReadEveryStrike()
  if (!isFree) return null
  if (isInstallationDue) {
    return pathname === PATHS.collection ? (
      <Suspense>
        <InstallationOffer />
      </Suspense>
    ) : null
  }
  return isPasskeyDue ? (
    <Suspense>
      <PasskeyOfferSheet />
    </Suspense>
  ) : null
}

function MemberPages() {
  useKeepNotifications()
  const openingWindow = useOpeningWindow()
  const [tour, setTour] = useState<'none' | 'open' | 'over'>(() =>
    isWelcomeTourDue() ? 'open' : 'none',
  )
  useEffect(() => {
    if (tour === 'over') arriveAtTop(document.querySelector('h1'))
  }, [tour])
  if (tour === 'open') return <FirstOpening onLeave={() => setTour('over')} />
  return (
    <>
      <Outlet />
      <StrikeWarning />
      {openingWindow === 'offer' && <OneOffer />}
      {openingWindow === 'recap' && <RecapWhenNew />}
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
