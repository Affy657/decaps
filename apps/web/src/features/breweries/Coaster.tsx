import { clsx } from 'clsx'
import { useState } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingInCap } from '@/shared/fittingWords'
import { breweryInitials } from './breweryInitials'
import styles from './Coaster.module.css'

type CoasterProps = {
  readonly name: string
  readonly logo: string | null
  readonly count?: number
}

export function Coaster({ name, logo, count }: CoasterProps) {
  const [lostLogo, setLostLogo] = useState<string | null>(null)
  const shownLogo = logo === lostLogo ? null : logo
  return (
    <span
      className={clsx(
        styles.coaster,
        count === 0 && styles.toFind,
        shownLogo !== null && styles.printed,
      )}
      aria-hidden="true"
    >
      {shownLogo === null ? (
        <span className={styles.initials}>{breweryInitials(name)}</span>
      ) : (
        <img
          className={styles.logo}
          src={shownLogo}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setLostLogo(shownLogo)}
        />
      )}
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
