import type { ReactNode } from 'react'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { foamAtTop } from '@/shared/topOfScreen'
import styles from './BadgeHeader.module.css'

type BadgeHeaderProps = {
  readonly start: ReactNode
  readonly badge: ReactNode
  readonly end: ReactNode
  readonly children: ReactNode
}

export function BadgeHeader({ start, badge, end, children }: BadgeHeaderProps) {
  return (
    <header className={styles.header}>
      <div ref={foamAtTop} className={styles.band}>
        <FoamBand />
      </div>
      <div className={styles.content}>
        <div className={styles.top}>
          {start}
          <div className={styles.badge}>{badge}</div>
          <div className={styles.end}>{end}</div>
        </div>
        {children}
      </div>
    </header>
  )
}
