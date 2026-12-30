import { clsx } from 'clsx'
import { SIDE_CAP, SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import { HardShadow } from '@/shared/components/HardShadow/HardShadow'
import type { BeerColor } from '@/shared/domain/beer'
import styles from './PileOfCaps.module.css'

const CAP_HEIGHT = 20.4
const SLIPS = [-2, 0, 1, 0, 0, 0, 0, 1, 1, 0]

type PileOfCapsProps = {
  readonly color: BeerColor | null
  readonly capCount: number
  readonly ghost?: boolean
}

export function PileOfCaps({ color, capCount, ghost = false }: PileOfCapsProps) {
  const height = (capCount - 1) * SIDE_CAP_STEP + CAP_HEIGHT
  const draw = (part: 'edge' | 'cap') => (
    <svg className={styles.standing} viewBox={`0 0 ${SIDE_CAP_WIDTH} ${height}`} aria-hidden="true">
      {Array.from({ length: capCount }, (_, position) => (
        <path
          key={position}
          className={styles[part]}
          d={SIDE_CAP}
          transform={`translate(${SLIPS[position % SLIPS.length]} ${height - CAP_HEIGHT - position * SIDE_CAP_STEP})`}
        />
      ))}
    </svg>
  )
  return (
    <span
      className={clsx(styles.pile, ghost && styles.ghost)}
      style={{
        '--side-color': `var(--beer-${color ?? 'uncolored'})`,
        aspectRatio: `${SIDE_CAP_WIDTH} / ${height}`,
      }}
      aria-hidden="true"
    >
      {!ghost && <HardShadow className={styles.shadow}>{draw('edge')}</HardShadow>}
      {draw('edge')}
      {draw('cap')}
    </span>
  )
}
