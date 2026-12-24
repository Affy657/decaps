import { WifiOff } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './UnsavedOpinion.module.css'

type UnsavedOpinionProps = {
  readonly unsaved: 'rating' | 'like' | null
  readonly onSaveAgain: () => void
}

export function UnsavedOpinion({ unsaved, onSaveAgain }: UnsavedOpinionProps) {
  const texts = useTexts()
  if (unsaved === null) return null
  return (
    <div role="alert" className={styles.notice}>
      <WifiOff className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>
        {unsaved === 'rating' ? texts.beerPage.unsavedRating : texts.beerPage.unsavedLike}
      </p>
      <button type="button" className={styles.retry} onClick={onSaveAgain}>
        {texts.common.retry}
      </button>
    </div>
  )
}
