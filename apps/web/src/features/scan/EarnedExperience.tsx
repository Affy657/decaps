import type { Progress } from '@/shared/api/client'
import { CountingNumber } from '@/shared/components/CountingNumber/CountingNumber'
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
      <p className={styles.earned}>
        <CountingNumber from={0} to={experience} write={newBeer.earned} />
      </p>
    </div>
  )
}
