import { CAP_SHAPE_SIZE, CRIMPED_EDGE, CRIMPED_FACE } from '@/shared/components/Cap/capShapes'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { MARKS } from './marks'
import type { QueueColor } from './queue'
import styles from './WantedCaps.module.css'

const CAP_BOX = `0 0 ${CAP_SHAPE_SIZE} ${CAP_SHAPE_SIZE}`

type WantedCapsProps = {
  readonly queue: readonly QueueColor[]
  readonly gone: QueueColor | null
  readonly settled: number
}

export function WantedCaps({ queue, gone, settled }: WantedCapsProps) {
  const { game: texts } = usePageTexts()
  const [wanted] = queue
  if (wanted === undefined) return null
  const caps = [
    ...(gone === null ? [] : [{ color: gone, place: -1 }]),
    ...queue.map((color, place) => ({ color, place })),
  ]
  return (
    <div className={styles.queue} role="img" aria-label={texts.wanted[wanted]}>
      {caps.map(({ color, place }) => (
        <svg
          key={settled + place}
          aria-hidden="true"
          className={styles.cap}
          viewBox={CAP_BOX}
          data-color={color}
          data-place={place > 0 ? undefined : place}
          style={{ '--place': place }}
        >
          <path className={styles.edge} d={CRIMPED_EDGE} />
          <path className={styles.face} d={CRIMPED_FACE} />
          <path className={styles.mark} d={MARKS[color]} />
        </svg>
      ))}
    </div>
  )
}
