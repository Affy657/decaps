import { Outlet } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { NotFoundPage } from './pages/NotFoundPage'

export function AdminRoute() {
  const { data: profile } = useProfile()
  return profile?.isAdmin === true ? <Outlet /> : <NotFoundPage />
}
