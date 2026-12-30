import type { ReactNode } from 'react'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './GuideSheet.module.css'

type GuideSheetProps = {
  readonly open: boolean
  readonly title: string
  readonly onClose: () => void
  readonly children: ReactNode
}

export function GuideSheet({ open, title, onClose, children }: GuideSheetProps) {
  const { common } = useTexts()
  return (
    <Sheet open={open} title={title} closeLabel={common.close} onClose={onClose}>
      <div className={styles.guide}>{children}</div>
    </Sheet>
  )
}
