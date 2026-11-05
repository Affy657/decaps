import { clsx } from 'clsx'
import type { CSSProperties } from 'react'
import { initialOf } from '../../domain/player'
import styles from './Avatar.module.css'

type AvatarProps = {
  name: string
  color: string
  size?: 'sm' | 'md' | 'lg'
}

export function Avatar({ name, color, size = 'md' }: AvatarProps) {
  const avatarColor = { '--avatar-color': color } as CSSProperties

  return (
    <span
      role="img"
      aria-label={name}
      className={clsx(styles.avatar, styles[size])}
      style={avatarColor}
    >
      {initialOf(name)}
    </span>
  )
}
