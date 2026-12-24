import { Cap } from '@/shared/components/Cap/Cap'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LoadingPage.module.css'

export function LoadingPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <Bubbles moving />
      <div className={styles.foam}>
        <div className={styles.edge}>
          <FoamBand />
        </div>
      </div>
      <div className={styles.cap} aria-hidden="true">
        <Cap>{texts.common.appName}</Cap>
      </div>
      <div className={styles.words} role="status" aria-label={texts.common.loading}>
        <p className={styles.motto}>{texts.opening.motto}</p>
        <p className={styles.slow}>{texts.opening.slow}</p>
      </div>
    </main>
  )
}
