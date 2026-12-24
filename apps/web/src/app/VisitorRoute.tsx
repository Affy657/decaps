import { Navigate, Outlet } from 'react-router'
import { PATHS } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

export function VisitorRoute() {
  return (
    <ProfileGate>
      {(profile) => (profile === null ? <Outlet /> : <Navigate to={PATHS.collection} replace />)}
    </ProfileGate>
  )
}
