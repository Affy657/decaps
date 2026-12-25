import type { ReactNode } from 'react'
import styles from './EmptyPanel.module.css'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'

type EmptyMessageProps = {
  readonly title: string
  readonly text?: string
  readonly announced?: boolean
  readonly children?: ReactNode
}

export function EmptyMessage({ title, text, announced = false, children }: EmptyMessageProps) {
  return (
    <div className={styles.message}>
      <div aria-live={announced ? 'polite' : undefined}>
        <h2 className={styles.title}>{title}</h2>
        {text !== undefined && <p className={styles.text}>{text}</p>}
      </div>
      {children}
    </div>
  )
}

type EmptyPanelProps = EmptyMessageProps & {
  readonly picture: ReactNode
}

export function EmptyPanel({ picture, ...message }: EmptyPanelProps) {
  return (
    <>
      <div className={styles.picture}>{picture}</div>
      <FoamPanel>
        <EmptyMessage {...message} />
      </FoamPanel>
    </>
  )
}
