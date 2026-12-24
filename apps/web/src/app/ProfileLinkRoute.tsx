import { Navigate, Outlet, useParams } from 'react-router'
import { memberPath, PATHS } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

export function ProfileLinkRoute() {
  const { username = '' } = useParams()
  return (
    <ProfileGate>
      {(profile) => {
        if (profile === null) return <Outlet />
        const isMine = profile.username.toLowerCase() === username.toLowerCase()
        return <Navigate to={isMine ? PATHS.profile : memberPath(username)} replace />
      }}
    </ProfileGate>
  )
}
