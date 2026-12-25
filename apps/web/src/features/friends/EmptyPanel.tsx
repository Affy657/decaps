import type { ReactNode } from 'react'
import styles from './EmptyPanel.module.css'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'

type EmptyPanelProps = {
  readonly picture: ReactNode
  readonly title: string
  readonly text?: string
  readonly announced?: boolean
  readonly children?: ReactNode
}

export function EmptyPanel(props: EmptyPanelProps) {
  const { picture, title, text, announced = false, children } = props
  return (
    <>
      <div className={styles.picture}>{picture}</div>
      <FoamPanel>
        <div className={styles.message}>
          <div aria-live={announced ? 'polite' : undefined}>
            <h2 className={styles.title}>{title}</h2>
            {text !== undefined && <p className={styles.text}>{text}</p>}
          </div>
          {children}
        </div>
      </FoamPanel>
    </>
  )
}
