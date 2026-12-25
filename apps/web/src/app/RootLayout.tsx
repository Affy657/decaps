import { ViewTransition } from 'react'
import { Outlet, ScrollRestoration, useLocation, type Location } from 'react-router'
import styles from './RootLayout.module.css'
import { useScreenChange } from './useScreenChange'

const FIRST_ENTRY = 'default'

const placeKey = ({ key, pathname }: Location) => (key === FIRST_ENTRY ? pathname : key)

export function RootLayout() {
  useScreenChange()
  const { pathname } = useLocation()
  return (
    <>
      <Outlet />
      <ViewTransition key={pathname} default="none" enter="screen-mark">
        <i className={styles.screenMark} aria-hidden="true" />
      </ViewTransition>
      <ScrollRestoration getKey={placeKey} />
    </>
  )
}
