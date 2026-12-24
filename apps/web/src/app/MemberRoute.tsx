import { Navigate, Outlet } from 'react-router'
import { readPendingCode } from '@/features/account/pendingCode'
import { isSigningUp } from '@/features/account/signUp'
import { PATHS } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

function whereTheyStopped(): string {
  if (isSigningUp()) return PATHS.newProfile
  return readPendingCode() === null ? PATHS.home : PATHS.code
}

export function MemberRoute() {
  return (
    <ProfileGate>
      {(profile) => (profile === null ? <Navigate to={whereTheyStopped()} replace /> : <Outlet />)}
    </ProfileGate>
  )
}
