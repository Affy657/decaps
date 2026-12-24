import { clsx } from 'clsx'
import type { Ref } from 'react'
import styles from './StickerTitle.module.css'

type StickerTitleProps = {
  readonly size?: 'md' | 'lg' | 'xl'
  readonly ref?: Ref<HTMLHeadingElement>
  readonly children: string
}

export function StickerTitle({ size = 'md', ref, children }: StickerTitleProps) {
  return (
    <h1 ref={ref} tabIndex={-1} className={clsx(styles.title, styles[size])}>
      {children}
    </h1>
  )
}
