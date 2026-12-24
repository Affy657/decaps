import type { Progress } from '@/shared/api/client'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './EarnedExperience.module.css'

type EarnedExperienceProps = {
  readonly experience: number
  readonly progress: Progress
}

export function EarnedExperience({ experience, progress }: EarnedExperienceProps) {
  const texts = useTexts()
  const { level, levelProgress, remainingExperience } = progress
  return (
    <>
      <div className={styles.words}>
        <p>
          <strong>{texts.newBeer.level(level)}</strong>,{' '}
          {texts.newBeer.remaining(remainingExperience)}
        </p>
        <p>{texts.newBeer.earned(experience)}</p>
      </div>
      <ProgressBar ratio={levelProgress} ariaLabel={texts.newBeer.level(level)} />
    </>
  )
}
