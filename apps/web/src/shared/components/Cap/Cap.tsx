import { clsx } from 'clsx'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { Tier } from '../../api/client'
import { useIsDrawn } from '../../nearby/isDrawn'
import { HardShadow } from '../HardShadow/HardShadow'
import styles from './Cap.module.css'
import { CapRing, CapSides, CapStar } from './CapTier'
import { CAP_SHAPE_SIZE, CRIMPED_EDGE, CRIMPED_FACE, FACE_IN_RING } from './capShapes'

const CAP_BOX = `0 0 ${CAP_SHAPE_SIZE} ${CAP_SHAPE_SIZE}`

type FaceProps = {
  readonly inRing: boolean
  readonly className?: string | undefined
}

function Face({ inRing, className }: FaceProps) {
  return inRing ? (
    <circle className={className} {...FACE_IN_RING} />
  ) : (
    <path className={className} d={CRIMPED_FACE} />
  )
}

type CapPhotoProps = {
  readonly inRing: boolean
  readonly source: string
  readonly onError?: (() => void) | undefined
}

function CapPhoto({ inRing, source, onError }: CapPhotoProps) {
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
        <Face inRing={inRing} />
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
  readonly tier?: Tier | null
  readonly photo?: string
  readonly onPhotoError?: () => void
  readonly children?: ReactNode
}

function DrawnCap({ tier = null, photo, onPhotoError, children }: Omit<CapProps, 'tone'>) {
  return (
    <>
      <HardShadow className={styles.shadow}>
        <svg className={styles.shape} viewBox={CAP_BOX} aria-hidden="true">
          {tier !== null && <CapSides tier={tier} inShadow />}
          <path d={CRIMPED_EDGE} />
        </svg>
      </HardShadow>
      <svg className={styles.shape} viewBox={CAP_BOX} aria-hidden="true">
        {tier !== null && <CapSides tier={tier} />}
        <path className={styles.edge} d={CRIMPED_EDGE} />
        {tier !== null && <CapRing tier={tier} />}
        <Face className={styles.face} inRing={tier !== null} />
        {photo !== undefined && (
          <CapPhoto inRing={tier !== null} source={photo} onError={onPhotoError} />
        )}
        {tier !== null && <CapStar tier={tier} />}
      </svg>
      <span className={styles.content}>{children}</span>
    </>
  )
}

export function Cap({ tone = 'brown', ...drawing }: CapProps) {
  const isDrawn = useIsDrawn()
  return (
    <span className={clsx(styles.cap, styles[tone])}>{isDrawn && <DrawnCap {...drawing} />}</span>
  )
}
