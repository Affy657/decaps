import type { Progress } from '@/shared/api/client'
import { CountingNumber } from '@/shared/components/CountingNumber/CountingNumber'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './EarnedExperience.module.css'

type EarnedExperienceProps = {
  readonly experience: number
  readonly progress: Progress
  readonly isEarned: boolean
}

export function EarnedExperience({ experience, progress, isEarned }: EarnedExperienceProps) {
  const { newBeer } = useTexts()
  return (
    <div className={styles.words}>
      <p>
        <strong>{newBeer.level(progress.level)}</strong>,{' '}
        {newBeer.remaining(progress.remainingExperience)}
      </p>
      <p className={styles.earned}>
        {isEarned ? (
          <CountingNumber from={0} to={experience} write={newBeer.earned} />
        ) : (
          newBeer.earned(experience)
        )}
      </p>
    </div>
  )
}
