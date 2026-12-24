import { FillingFrames } from '@/features/beers/FrameGrid'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LoadingCollection.module.css'

export function LoadingCollection() {
  const texts = useTexts()
  return (
    <>
      <output className={styles.text}>{texts.collection.loadingText}</output>
      <FillingFrames count={9} />
    </>
  )
}
