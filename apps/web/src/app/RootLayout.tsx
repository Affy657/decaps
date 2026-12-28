import { ViewTransition } from 'react'
import { ScrollRestoration, useLocation, type Location } from 'react-router'
import { SimulationButton } from '@/features/simulations/SimulationButton'
import { RealOrSimulatedPages } from './RealOrSimulatedPages'
import styles from './RootLayout.module.css'
import { useScreenChange } from './useScreenChange'

const FIRST_ENTRY = 'default'

const placeKey = ({ key, pathname }: Location) => (key === FIRST_ENTRY ? pathname : key)

export function RootLayout() {
  useScreenChange()
  const { pathname } = useLocation()
  return (
    <>
      <RealOrSimulatedPages />
      <ViewTransition key={pathname} default="none" enter="screen-mark">
        <i className={styles.screenMark} aria-hidden="true" />
      </ViewTransition>
      <ScrollRestoration getKey={placeKey} />
      <SimulationButton />
    </>
  )
}
