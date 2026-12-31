import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './SkipBack.module.css'

export function SkipBack({ onSkip }: { readonly onSkip: () => void }) {
  const { identify } = useTexts()
  const skip = () => {
    vibrate('tap')
    onSkip()
  }
  return (
    <button type="button" className={styles.skip} onClick={skip}>
      {identify.skipBack}
    </button>
  )
}
