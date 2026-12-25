import { clsx } from 'clsx'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Cap.module.css'
import { CAP_SHAPE_SIZE, CRIMPED_EDGE, CRIMPED_FACE } from './capShapes'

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
        width={CAP_SHAPE_SIZE}
        height={CAP_SHAPE_SIZE}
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
      <svg
        className={styles.shape}
        viewBox={`0 0 ${CAP_SHAPE_SIZE} ${CAP_SHAPE_SIZE}`}
        aria-hidden="true"
      >
        <path className={styles.edge} d={CRIMPED_EDGE} />
        <path className={styles.face} d={CRIMPED_FACE} />
        {photo !== undefined && <CapPhoto source={photo} onError={onPhotoError} />}
      </svg>
      <span className={styles.content}>{children}</span>
    </span>
  )
}
