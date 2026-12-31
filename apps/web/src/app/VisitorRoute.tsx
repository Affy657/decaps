import { useMemo } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { isWayOutDue } from '@/features/account/embeddedBrowser'
import { arrivalPath } from '@/features/account/inviter'
import { readInvitation } from '@/features/account/invitation'
import { PATHS } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

function Arrival() {
  const path = useMemo(() => arrivalPath(), [])
  return <Navigate to={path} replace />
}

export function VisitorRoute() {
  const { pathname } = useLocation()
  const isWelcome = pathname === PATHS.home && readInvitation() !== null && !isWayOutDue()
  return (
    <ProfileGate waiting={isWelcome ? <Outlet /> : undefined}>
      {(profile) => (profile === null ? <Outlet /> : <Arrival />)}
    </ProfileGate>
  )
}
