import type { ReactNode } from 'react'
import { useTexts } from '../../i18n/useTexts'
import { SheetWindow } from '../Sheet/SheetWindow'
import styles from './InfoSheet.module.css'

type InfoSheetProps = {
  readonly open: boolean
  readonly title: string
  readonly onClose: () => void
  readonly children: ReactNode
}

export function InfoSheet({ open, title, onClose, children }: InfoSheetProps) {
  const { common } = useTexts()
  return (
    <SheetWindow open={open} title={title} closeLabel={common.close} onClose={onClose}>
      <div className={styles.words}>{children}</div>
    </SheetWindow>
  )
}
