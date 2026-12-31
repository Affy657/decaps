import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import textStyles from '@/styles/text.module.css'
import styles from './NamedPicture.module.css'
import { OpenedBeer } from './OpenedBeer'

type NamedPictureProps = {
  readonly name: string
  readonly opens?: string | undefined
  readonly children: ReactNode
}

export function NamedPicture({ name, opens, children }: NamedPictureProps) {
  return (
    <span aria-hidden="true">
      <OpenedBeer beer={opens}>{children}</OpenedBeer>
      <span className={clsx(textStyles.clamped, styles.name)}>{name}</span>
    </span>
  )
}
