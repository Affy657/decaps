import { clsx } from 'clsx'
import { useState, type ReactNode } from 'react'
import type { BadgeColor } from '../../api/client'
import { Cap } from '../Cap/Cap'
import styles from './Badge.module.css'

type BadgeProps = {
  readonly color: BadgeColor
  readonly photo?: string | null
  readonly children?: ReactNode
}

export function Badge({ color, photo = null, children }: BadgeProps) {
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null)
  const isPhotoShown = photo !== null && photo !== brokenPhoto
  return (
    <span className={clsx(styles.badge, styles[color])} aria-hidden="true">
      {isPhotoShown ? (
        <Cap photo={photo} onPhotoError={() => setBrokenPhoto(photo)} />
      ) : (
        <Cap>{children}</Cap>
      )}
    </span>
  )
}
