import type { ReactNode } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Ghosts.module.css'

type GhostsProps = {
  readonly text?: string
  readonly children: ReactNode
}

export function Ghosts({ text, children }: GhostsProps) {
  const { common } = useTexts()
  return (
    <div className={styles.ghosts}>
      <output className={styles.unseen}>{text ?? common.loading}</output>
      <div aria-hidden="true">{children}</div>
    </div>
  )
}
