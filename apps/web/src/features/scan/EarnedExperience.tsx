import type { Progress } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './EarnedExperience.module.css'

type EarnedExperienceProps = {
  readonly experience: number
  readonly progress: Progress
}

export function EarnedExperience({ experience, progress }: EarnedExperienceProps) {
  const { newBeer } = useTexts()
  return (
    <div className={styles.words}>
      <p>
        <strong>{newBeer.level(progress.level)}</strong>,{' '}
        {newBeer.remaining(progress.remainingExperience)}
      </p>
      <p className={styles.earned}>{newBeer.earned(experience)}</p>
    </div>
  )
}
