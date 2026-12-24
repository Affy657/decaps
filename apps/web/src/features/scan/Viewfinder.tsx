import type { ReactNode } from 'react'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Viewfinder.module.css'

type ViewfinderProps = {
  readonly aiming: boolean
  readonly children?: ReactNode
}

export function Viewfinder({ aiming, children }: ViewfinderProps) {
  const texts = useTexts()
  return (
    <div className={styles.viewfinder}>
      <div className={styles.instructions}>
        <StickerTitle>{texts.scan.aim}</StickerTitle>
        <p className={styles.hint}>{texts.scan.aimHint}</p>
      </div>
      <div className={styles.window}>
        <span className={styles.corners} aria-hidden="true" />
        {aiming && <span className={styles.line} aria-hidden="true" />}
        {children}
      </div>
    </div>
  )
}
