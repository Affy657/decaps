import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import landingStyles from './landing.module.css'
import styles from './ScanPicture.module.css'

type ScanPictureProps = {
  readonly icon: LucideIcon
  readonly tone?: 'brown' | 'red'
  readonly capPosition?: 'corner' | 'below'
  readonly straight?: boolean
  readonly landing?: boolean
  readonly children: ReactNode
}

export function ScanPicture({
  icon: Icon,
  tone = 'brown',
  capPosition = 'corner',
  straight = false,
  landing = false,
  children,
}: ScanPictureProps) {
  return (
    <div className={styles.picture}>
      <div className={clsx(!straight && styles.tilt, landing && styles.dropping)}>{children}</div>
      <div
        className={clsx(
          styles.cap,
          capPosition === 'below' && styles.below,
          landing && landingStyles.slap,
        )}
      >
        <Cap tone={tone}>
          <Icon className={styles.icon} aria-hidden="true" />
        </Cap>
      </div>
    </div>
  )
}
