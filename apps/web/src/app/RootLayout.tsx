import { Outlet, ScrollRestoration, type Location } from 'react-router'
import { useScreenChange } from './useScreenChange'

const FIRST_ENTRY = 'default'

const placeKey = ({ key, pathname }: Location) => (key === FIRST_ENTRY ? pathname : key)

export function RootLayout() {
  useScreenChange()
  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={placeKey} />
    </>
  )
}
