import { useEffect, useRef, useState, type AnimationEvent } from 'react'
import { animationDurationOf } from '../../animationDuration'
import styles from './CountingNumber.module.css'

const slowingDown = (share: number) => 1 - (1 - share) ** 3

type CountingNumberProps = {
  readonly from: number
  readonly to: number
  readonly write: (value: number) => string
}

export function CountingNumber({ from, to, write }: CountingNumberProps) {
  const [value, setValue] = useState(from)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const count = ({ currentTarget }: AnimationEvent) => {
    const duration = animationDurationOf(currentTarget)
    let start: number | null = null
    const move = (now: number) => {
      start ??= now
      const share = Math.min((now - start) / duration, 1)
      setValue(Math.round(from + (to - from) * slowingDown(share)))
      if (share < 1) frame.current = requestAnimationFrame(move)
    }
    frame.current = requestAnimationFrame(move)
  }

  if (value === to) return <>{write(to)}</>
  return (
    <span className={styles.number}>
      <span className={styles.reached}>{write(to)}</span>
      <span className={styles.running} aria-hidden="true" onAnimationStart={count}>
        {write(value)}
      </span>
    </span>
  )
}
