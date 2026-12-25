import { clsx } from 'clsx'
import { useState, type ReactNode } from 'react'
import type { BadgeColor, Tier } from '../../api/client'
import { Cap } from '../Cap/Cap'
import styles from './Badge.module.css'

type BadgeProps = {
  readonly color: BadgeColor
  readonly tier?: Tier | null | undefined
  readonly photo?: string | null
  readonly children?: ReactNode
}

export function Badge({ color, tier = null, photo = null, children }: BadgeProps) {
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null)
  const isPhotoShown = photo !== null && photo !== brokenPhoto
  return (
    <span className={clsx(styles.badge, styles[color])} aria-hidden="true">
      {isPhotoShown ? (
        <Cap tier={tier} photo={photo} onPhotoError={() => setBrokenPhoto(photo)} />
      ) : (
        <Cap tier={tier}>{children}</Cap>
      )}
    </span>
  )
}
