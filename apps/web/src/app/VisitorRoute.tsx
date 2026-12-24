import { useEffect, useMemo } from 'react'
import { Navigate, Outlet } from 'react-router'
import { arrivalPath } from '@/features/account/inviter'
import { wakeServer } from '@/shared/api/wakeServer'
import { ProfileGate } from './ProfileGate'

function Arrival() {
  const path = useMemo(() => arrivalPath(), [])
  return <Navigate to={path} replace />
}

export function VisitorRoute() {
  useEffect(wakeServer, [])
  return <ProfileGate>{(profile) => (profile === null ? <Outlet /> : <Arrival />)}</ProfileGate>
}
