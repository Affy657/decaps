import { clsx } from 'clsx'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Cap.module.css'

const CRIMPED_EDGE =
  'M51.0 6.1Q60.0 -5.4 69.0 6.1Q81.2 -1.9 86.0 12.0Q100.2 8.4 100.2 23.0Q114.8 24.2 110.0 38.1Q123.4 43.9 114.4 55.5Q125.2 65.4 112.9 73.4Q119.9 86.3 105.7 89.9Q108.1 104.3 93.5 103.1Q91.1 117.5 77.7 111.6Q70.8 124.5 60.0 114.6Q49.2 124.5 42.3 111.6Q28.9 117.5 26.5 103.1Q11.9 104.3 14.3 89.9Q0.1 86.3 7.1 73.4Q-5.2 65.4 5.6 55.5Q-3.4 43.9 10.0 38.1Q5.2 24.2 19.8 23.0Q19.8 8.4 34.0 12.0Q38.8 -1.9 51.0 6.1Z'
const CRIMPED_FACE =
  'M52.0 12.1Q60.0 0.6 68.0 12.1Q79.3 3.8 83.1 17.3Q96.5 13.1 95.8 27.1Q109.7 27.5 104.5 40.5Q117.6 45.4 108.4 56.0Q119.2 64.9 107.1 71.9Q114.4 83.9 100.7 86.6Q103.7 100.2 89.9 98.4Q88.3 112.2 75.8 106.0Q69.8 118.6 60.0 108.6Q50.2 118.6 44.2 106.0Q31.7 112.2 30.1 98.4Q16.3 100.2 19.3 86.6Q5.6 83.9 12.9 71.9Q0.8 64.9 11.6 56.0Q2.4 45.4 15.5 40.5Q10.3 27.5 24.2 27.1Q23.5 13.1 36.9 17.3Q40.7 3.8 52.0 12.1Z'

type CapPhotoProps = {
  readonly source: string
  readonly onError?: (() => void) | undefined
}

function CapPhoto({ source, onError }: CapPhotoProps) {
  const faceId = useId()
  const image = useRef<SVGImageElement>(null)

  useEffect(() => {
    const shown = image.current
    if (shown === null || onError === undefined) return undefined
    shown.addEventListener('error', onError)
    return () => shown.removeEventListener('error', onError)
  }, [onError])

  return (
    <>
      <clipPath id={faceId}>
        <path d={CRIMPED_FACE} />
      </clipPath>
      <image
        ref={image}
        href={source}
        width="120"
        height="120"
        clipPath={`url(#${faceId})`}
        preserveAspectRatio="xMidYMid slice"
      />
    </>
  )
}

type CapProps = {
  readonly tone?: 'brown' | 'red' | 'open' | 'accent'
  readonly photo?: string
  readonly onPhotoError?: () => void
  readonly children?: ReactNode
}

export function Cap({ tone = 'brown', photo, onPhotoError, children }: CapProps) {
  return (
    <span className={clsx(styles.cap, styles[tone])}>
      <svg className={styles.shape} viewBox="0 0 120 120" aria-hidden="true">
        <path className={styles.edge} d={CRIMPED_EDGE} />
        <path className={styles.face} d={CRIMPED_FACE} />
        {photo !== undefined && <CapPhoto source={photo} onError={onPhotoError} />}
      </svg>
      <span className={styles.content}>{children}</span>
    </span>
  )
}
