import { clsx } from 'clsx'
import { useId, type ReactNode } from 'react'
import styles from './Bottle.module.css'

const BOTTLE =
  'M32.0 14V113.8c0 41.1 -32.0 32.9 -32.0 69.8V302q0 14 14 14h72q14 0 14-14V183.6c0 -37.0 -32.0 -28.8 -32.0 -69.8V14z'

type BottleProps = {
  readonly className?: string | undefined
  readonly children: ReactNode
}

export function Bottle({ className, children }: BottleProps) {
  const insideId = useId()
  return (
    <svg className={clsx(styles.bottle, className)} viewBox="-12 -12 124 340" aria-hidden="true">
      <clipPath id={insideId}>
        <path d={BOTTLE} />
      </clipPath>
      <path className={styles.outline} d={BOTTLE} />
      <path className={styles.glass} d={BOTTLE} />
      <g clipPath={`url(#${insideId})`}>{children}</g>
      <rect className={styles.stopper} x="27" width="46" height="18" rx="5" />
    </svg>
  )
}
