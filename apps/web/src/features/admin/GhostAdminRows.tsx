import type { ReactNode } from 'react'
import { placesOf } from '@/shared/placesOf'
import styles from './AdminPages.module.css'
import { GhostAdminRow, type GhostAdminRowProps } from './GhostAdminRow'

const ROWS = 8

type GhostAdminRowsProps = Pick<GhostAdminRowProps, 'picture'> & {
  readonly count?: number
  readonly heading?: ReactNode
}

export function GhostAdminRows({ count = ROWS, heading, ...row }: GhostAdminRowsProps) {
  return (
    <div className={styles.section}>
      {heading}
      <div className={styles.wideList}>
        {placesOf(count).map((place) => (
          <GhostAdminRow key={place} place={place} {...row} />
        ))}
      </div>
    </div>
  )
}
