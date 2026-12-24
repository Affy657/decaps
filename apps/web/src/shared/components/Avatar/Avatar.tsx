import { clsx } from 'clsx'
import { initialOf } from '../../domain/player'
import styles from './Avatar.module.css'

type AvatarProps = {
  readonly name: string
  readonly color: string
  readonly size?: 'sm' | 'md' | 'lg'
}

export function Avatar({ name, color, size = 'md' }: AvatarProps) {
  const avatarColor = { '--avatar-color': color }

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
