import { clsx } from 'clsx'
import type { Progress } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useMoments } from '@/shared/feedback/useMoments'
import { useTexts } from '@/shared/i18n/useTexts'
import landingStyles from './landing.module.css'
import styles from './LevelUp.module.css'
import { LEVEL_LANDING } from './moments'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'

const SMALL_CAPS = [
  { color: 'amber', across: -56, down: -21, size: 24, tilt: 12 },
  { color: 'red', across: 58, down: -7, size: 24, tilt: -14 },
  { color: 'white', across: -51, down: 38, size: 21, tilt: 8 },
  { color: 'brown', across: 52, down: 49, size: 22, tilt: 10 },
] as const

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
        <div className={styles.caps} aria-hidden="true">
          {SMALL_CAPS.map(({ color, across, down, size, tilt }) => (
            <div
              key={color}
              className={clsx(landingStyles.fall, styles.smallCap)}
              style={{
                '--cap-color': `var(--beer-${color})`,
                '--across': across,
                '--down': down,
                '--size': size,
                rotate: `${tilt}deg`,
              }}
            >
              <Cap />
            </div>
          ))}
          <div className={clsx(landingStyles.fall, styles.levelCap)} onAnimationStart={landCap}>
            <Cap>
              <span className={styles.words}>
                {texts.levelUp.level}
                <span className={styles.level}>{level}</span>
              </span>
            </Cap>
          </div>
        </div>
      }
    >
      <h2 className={screenStyles.name}>{texts.levelUp.text(level)}</h2>
      <p className={styles.next}>{texts.levelUp.next(remainingExperience, level + 1)}</p>
      <ProgressBar ratio={levelProgress} ariaLabel={texts.newBeer.level(level)} />
      <OutcomeActions onScanAgain={onScanAgain} />
    </OutcomeScreen>
  )
}
