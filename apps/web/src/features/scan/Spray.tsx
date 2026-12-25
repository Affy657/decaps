import { clsx } from 'clsx'
import { Cap } from '@/shared/components/Cap/Cap'
import styles from './Spray.module.css'

const DROPS = [
  { across: -40, up: 30, size: 0.9, late: 0, tone: 'red' },
  { across: -31, up: 44, size: 1.4, late: 3, tone: 'accent' },
  { across: -24, up: 26, size: 0.7, late: 6, tone: 'open' },
  { across: -18, up: 52, size: 1.1, late: 0, tone: 'red' },
  { across: -11, up: 40, size: 1.6, late: 4, tone: 'accent' },
  { across: -5, up: 58, size: 0.8, late: 2, tone: 'open' },
  { across: 4, up: 48, size: 1.3, late: 0, tone: 'red' },
  { across: 10, up: 34, size: 0.7, late: 5, tone: 'accent' },
  { across: 16, up: 55, size: 1, late: 2, tone: 'open' },
  { across: 23, up: 42, size: 1.5, late: 5, tone: 'red' },
  { across: 30, up: 28, size: 0.8, late: 0, tone: 'accent' },
  { across: 39, up: 38, size: 1.2, late: 3, tone: 'open' },
] as const

type SprayProps = {
  readonly of: 'foam' | 'caps'
}

export function Spray({ of: matter }: SprayProps) {
  return (
    <div className={clsx(styles.spray, styles[matter])} aria-hidden="true">
      {DROPS.map(({ across, up, size, late, tone }) => (
        <i
          key={across}
          className={styles.drop}
          style={{ '--across': across, '--up': up, '--size': size, '--late': late }}
        >
          {matter === 'caps' && <Cap tone={tone} />}
        </i>
      ))}
    </div>
  )
}
