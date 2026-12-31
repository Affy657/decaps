import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import textStyles from '@/styles/text.module.css'
import styles from './Ghosts.module.css'

type GhostsProps = {
  readonly text?: string
  readonly fillsScreen?: boolean
  readonly children: ReactNode
}

export function Ghosts({ text, fillsScreen = false, children }: GhostsProps) {
  const { common } = useTexts()
  return (
    <div className={clsx(styles.ghosts, fillsScreen && styles.filling)}>
      <output className={textStyles.unseen}>{text ?? common.loading}</output>
      <div aria-hidden="true">{children}</div>
    </div>
  )
}
