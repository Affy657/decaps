import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router'
import { wakeServer } from '@/shared/api/wakeServer'
import { PATHS } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

export function VisitorRoute() {
  useEffect(wakeServer, [])
  return (
    <ProfileGate>
      {(profile) => (profile === null ? <Outlet /> : <Navigate to={PATHS.collection} replace />)}
    </ProfileGate>
  )
}
