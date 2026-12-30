import { clsx } from 'clsx'
import { HardShadow } from '@/shared/components/HardShadow/HardShadow'
import styles from './Heart.module.css'

const HEART_BOX = '-3 -2.5 30 29'
const HEART =
  'M12 20.5C5 15.5 2.5 12 2.5 8.3 2.5 5.5 4.6 3.5 7.2 3.5c2 0 3.7 1 4.8 2.8 1.1-1.8 2.8-2.8 4.8-2.8 2.6 0 4.7 2 4.7 4.8 0 3.7-2.5 7.2-9.5 12.2Z'

type HeartProps = {
  readonly flat?: boolean
}

export function Heart({ flat = false }: HeartProps) {
  return (
    <span className={styles.heart} aria-hidden="true">
      {!flat && (
        <HardShadow>
          <svg className={clsx(styles.drawing, styles.inShadow)} viewBox={HEART_BOX}>
            <path d={HEART} />
          </svg>
        </HardShadow>
      )}
      <svg className={styles.drawing} viewBox={HEART_BOX}>
        <path d={HEART} />
      </svg>
    </span>
  )
}
