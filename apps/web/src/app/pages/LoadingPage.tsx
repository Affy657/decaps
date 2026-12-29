import { useEffect, useState } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { foamAtTop } from '@/shared/topOfScreen'
import styles from './LoadingPage.module.css'

const SLOW_AFTER_MS = 3000

export function LoadingPage() {
  const texts = useTexts()
  const [isSlow, setIsSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])
  return (
    <main className={styles.page}>
      <Bubbles moving />
      <div ref={foamAtTop} className={styles.foam}>
        <div className={styles.edge}>
          <FoamBand />
        </div>
      </div>
      <div className={styles.cap} aria-hidden="true">
        <Cap>{texts.common.appName}</Cap>
      </div>
      <output className={styles.words} aria-label={texts.common.loading}>
        {isSlow ? (
          <span className={styles.slow}>{texts.opening.slow}</span>
        ) : (
          <span>{texts.opening.motto}</span>
        )}
      </output>
    </main>
  )
}
