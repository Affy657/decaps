import { Navigate, Outlet, useParams } from 'react-router'
import { beerPath } from '@/shared/paths'
import { ProfileGate } from './ProfileGate'

export function BeerLinkRoute() {
  const { beerId = '' } = useParams()
  return (
    <ProfileGate>
      {(profile) => (profile === null ? <Outlet /> : <Navigate to={beerPath(beerId)} replace />)}
    </ProfileGate>
  )
}
