import { clsx } from 'clsx'
import styles from './Bubbles.module.css'
import { usePoppingBubbles } from './usePoppingBubbles'

const BUBBLES = [
  { left: 4, bottom: 65, size: 12, duration: 4.4, delay: -2.8 },
  { left: 9, bottom: 75, size: 8, duration: 5.2, delay: -1.2 },
  { left: 15, bottom: 58, size: 8, duration: 4.8, delay: -3.8 },
  { left: 88, bottom: 60, size: 10, duration: 6.9, delay: -1.8 },
  { left: 92, bottom: 90, size: 12, duration: 6.8, delay: -1.4 },
  { left: 96, bottom: 56, size: 12, duration: 6.2, delay: -5.1 },
  { left: 6, bottom: 48, size: 8, duration: 7, delay: -2.4 },
  { left: 94, bottom: 46, size: 20, duration: 4.9, delay: -1.7 },
  { left: 12, bottom: 44, size: 16, duration: 6.1, delay: -3 },
  { left: 86, bottom: 74, size: 10, duration: 5.1, delay: -5.7 },
  { left: 23, bottom: 88, size: 8, duration: 4.2, delay: -4.4 },
  { left: 77, bottom: 60, size: 20, duration: 5.9, delay: -3.3 },
]

type BubblesProps = {
  readonly moving?: boolean
  readonly behindPage?: boolean
}

export function Bubbles({ moving = false, behindPage = false }: BubblesProps) {
  const { layerRef, bursts, bringBack } = usePoppingBubbles()
  return (
    <div
      ref={layerRef}
      className={clsx(styles.bubbles, moving && styles.moving, behindPage && styles.behindPage)}
      aria-hidden="true"
    >
      {BUBBLES.map(({ left, bottom, size, duration, delay }, index) => (
        <span
          key={`${left}-${bottom}`}
          className={clsx(styles.bubble, bursts.has(index) && styles.popped)}
          data-bubble={bursts.has(index) ? undefined : index}
          onAnimationIteration={() => bringBack(index)}
          style={{
            '--left': `${left}%`,
            '--bottom': `${bottom}%`,
            '--size': `${size / 16}rem`,
            '--duration': `${duration}s`,
            '--delay': `${delay}s`,
          }}
        />
      ))}
      {[...bursts].map(([index, { x, y, size }]) => (
        <span
          key={index}
          className={styles.burst}
          style={{ '--x': `${x}px`, '--y': `${y}px`, '--size': `${size}px` }}
        />
      ))}
    </div>
  )
}
