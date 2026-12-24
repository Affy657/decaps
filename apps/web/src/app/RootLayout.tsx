import { Outlet, ScrollRestoration, type Location } from 'react-router'

const FIRST_ENTRY = 'default'

const placeKey = ({ key, pathname }: Location) => (key === FIRST_ENTRY ? pathname : key)

export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={placeKey} />
    </>
  )
}
