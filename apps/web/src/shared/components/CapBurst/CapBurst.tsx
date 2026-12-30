import type { AnimationEventHandler } from 'react'
import { useState } from 'react'
import { CAP_SHAPE_SIZE, CRIMPED_EDGE, CRIMPED_FACE } from '../Cap/capShapes'
import styles from './CapBurst.module.css'
import { CAP_THROWS } from './capThrows'

const CAP_BOX = `0 0 ${CAP_SHAPE_SIZE} ${CAP_SHAPE_SIZE}`

type CapBurstProps = {
  readonly onAnimationStart?: AnimationEventHandler
}

export function CapBurst({ onAnimationStart }: CapBurstProps) {
  const [isOver, setIsOver] = useState(false)
  if (isOver) return null
  return (
    <span
      className={styles.burst}
      aria-hidden="true"
      onAnimationStart={onAnimationStart}
      onAnimationEnd={({ target, currentTarget }) => setIsOver(target === currentTarget)}
    >
      {CAP_THROWS.map(({ color, across, up, rise, drop, late, size, turn }) => (
        <span
          key={across}
          className={styles.path}
          style={{
            '--cap-color': `var(--beer-${color})`,
            '--across': across,
            '--up': up,
            '--rise': rise,
            '--drop': drop,
            '--late': late,
            '--size': size,
            '--turn': turn,
          }}
        >
          <span className={styles.height}>
            <svg className={styles.cap} viewBox={CAP_BOX}>
              <path className={styles.shadow} d={CRIMPED_EDGE} />
              <path className={styles.edge} d={CRIMPED_EDGE} />
              <path className={styles.face} d={CRIMPED_FACE} />
            </svg>
          </span>
        </span>
      ))}
    </span>
  )
}
