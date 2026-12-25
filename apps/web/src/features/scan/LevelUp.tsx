import { clsx } from 'clsx'
import type { Progress } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useMoments } from '@/shared/feedback/useMoments'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LevelUp.module.css'
import { LEVEL_LANDING } from './moments'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import slapStyles from './slap.module.css'
import { Spray } from './Spray'

type LevelUpProps = {
  readonly progress: Progress
  readonly onScanAgain: () => void
}

export function LevelUp({ progress, onScanAgain }: LevelUpProps) {
  const texts = useTexts()
  const landCap = useMoments(LEVEL_LANDING)
  const { level, levelProgress, remainingExperience } = progress
  return (
    <OutcomeScreen
      title={texts.levelUp.title}
      foamy
      stage={
        <>
          <div
            className={clsx(slapStyles.slap, styles.cap)}
            aria-hidden="true"
            onAnimationStart={landCap}
          >
            <Cap>
              <span className={styles.words}>
                {texts.levelUp.level}
                <span className={styles.level}>{level}</span>
              </span>
            </Cap>
          </div>
          <Spray of="caps" />
        </>
      }
    >
      <h2 className={screenStyles.name}>{texts.levelUp.text(level)}</h2>
      <p className={styles.next}>{texts.levelUp.next(remainingExperience, level + 1)}</p>
      <ProgressBar ratio={levelProgress} ariaLabel={texts.newBeer.level(level)} />
      <OutcomeActions onScanAgain={onScanAgain} />
    </OutcomeScreen>
  )
}
