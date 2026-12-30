import { clsx } from 'clsx'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingInCap } from '@/shared/fittingWords'
import { breweryInitials } from './breweryInitials'
import styles from './Coaster.module.css'

type CoasterProps = {
  readonly name: string
  readonly count?: number
}

export function Coaster({ name, count }: CoasterProps) {
  return (
    <span className={clsx(styles.coaster, count === 0 && styles.toFind)} aria-hidden="true">
      <span className={styles.initials}>{breweryInitials(name)}</span>
      {count !== undefined && count > 0 && (
        <span className={styles.cap}>
          <Cap>
            <span className={styles.count} style={fittingInCap(String(count))}>
              {count}
            </span>
          </Cap>
        </span>
      )}
    </span>
  )
}
