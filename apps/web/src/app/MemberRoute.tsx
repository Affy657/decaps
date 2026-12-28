import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { keepAskedPage } from '@/features/account/inviter'
import { readPendingCode } from '@/features/account/pendingCode'
import { useKeepNotifications } from '@/features/account/useNotifications'
import { isSigningUp } from '@/features/account/signUp'
import { StrikeWarning } from '@/features/strikes/StrikeWarning'
import { SuspendedPage } from '@/features/strikes/SuspendedPage'
import { PATHS } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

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

function MemberPages() {
  useKeepNotifications()
  return (
    <>
      <Outlet />
      <StrikeWarning />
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
