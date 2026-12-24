import { WifiOff } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './UnsavedOpinion.module.css'
import { useUnsavedOpinion } from './useOpinion'

export function UnsavedOpinion() {
  const texts = useTexts()
  const unsaved = useUnsavedOpinion()
  if (unsaved === null) return null
  const { part, isSaving, saveAgain } = unsaved
  return (
    <div role="alert" className={styles.notice}>
      <WifiOff className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>
        {part === 'rating' ? texts.beerPage.unsavedRating : texts.beerPage.unsavedLike}
      </p>
      <button
        type="button"
        className={styles.retry}
        aria-busy={isSaving}
        onClick={isSaving ? undefined : saveAgain}
      >
        {texts.common.retry}
      </button>
    </div>
  )
}
