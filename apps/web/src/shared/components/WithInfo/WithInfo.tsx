import type { ReactNode } from 'react'
import type { Explanation } from './explanation'
import { InfoButton } from './InfoButton'
import styles from './WithInfo.module.css'

type WithInfoProps = {
  readonly info: Explanation | undefined
  readonly children: ReactNode
}

export function WithInfo({ info, children }: WithInfoProps) {
  return info === undefined ? (
    children
  ) : (
    <div className={styles.row}>
      {children}
      <InfoButton {...info} />
    </div>
  )
}
