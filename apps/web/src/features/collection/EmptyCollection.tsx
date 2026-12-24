import { GhostFrames } from '@/features/beers/FrameGrid'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './EmptyCollection.module.css'

const NEXT_BEERS = 5

export function EmptyCollection() {
  const texts = useTexts()
  return (
    <>
      <GhostFrames count={NEXT_BEERS}>
        <CrimpedFrame shape="portrait" look="strongGhost">
          <span className={styles.first}>{texts.collection.firstBeer}</span>
        </CrimpedFrame>
      </GhostFrames>
      <div className={styles.words}>
        <h2 className={styles.title}>{texts.collection.emptyTitle}</h2>
        <p>{texts.collection.emptyText}</p>
      </div>
      <svg className={styles.arrow} viewBox="0 0 70 90" aria-hidden="true">
        <path d="M54 6C66 34 52 66 10 74M30 56L9 74L34 86" />
      </svg>
    </>
  )
}
