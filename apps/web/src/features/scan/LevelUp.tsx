import { clsx } from 'clsx'
import { useProfile } from '@/features/account/useProfile'
import type { Progress, Tier } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { CapBurst } from '@/shared/components/CapBurst/CapBurst'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useMoments } from '@/shared/feedback/useMoments'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { myLevelPath } from '@/shared/paths'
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

const CAPS_AROUND_A_BADGE = [
  { color: 'amber', across: -62, down: -36, size: 24, tilt: 12 },
  { color: 'red', across: 62, down: -30, size: 24, tilt: -14 },
  { color: 'white', across: -56, down: 54, size: 21, tilt: 8 },
  { color: 'brown', across: 56, down: 58, size: 22, tilt: 10 },
] as const

function LevelCap({ level }: { readonly level: number }) {
  const { levelUp } = useTexts()
  return (
    <Cap>
      <span className={styles.words}>
        {levelUp.level}
        <span className={styles.level}>{level}</span>
      </span>
    </Cap>
  )
}

function TierBadge({ tier }: { readonly tier: Tier }) {
  const { data: profile } = useProfile()
  return profile ? <MemberBadge member={{ ...profile, tier }} /> : null
}

type LevelUpProps = {
  readonly beerId: string
  readonly progress: Progress
  readonly gainedTier: Tier | null
  readonly onScanAgain: () => void
}

export function LevelUp({ beerId, progress, gainedTier, onScanAgain }: LevelUpProps) {
  const texts = useTexts()
  const landCap = useMoments(LEVEL_LANDING)
  const { level, levelProgress, remainingExperience } = progress
  return (
    <OutcomeScreen
      title={gainedTier === null ? texts.levelUp.title : texts.tiers.capsules[gainedTier]}
      foamy
      stage={
        <div className={clsx(styles.caps, gainedTier !== null && styles.ringed)} aria-hidden="true">
          <div className={clsx(landingStyles.fall, styles.levelCap)} onAnimationStart={landCap}>
            {gainedTier === null ? <LevelCap level={level} /> : <TierBadge tier={gainedTier} />}
          </div>
          {(gainedTier === null ? SMALL_CAPS : CAPS_AROUND_A_BADGE).map(
            ({ color, across, down, size, tilt }, order) => (
              <div
                key={color}
                className={styles.smallCap}
                style={{
                  '--cap-color': `var(--beer-${color})`,
                  '--across': across,
                  '--down': down,
                  '--size': size,
                  '--order': order,
                  rotate: `${tilt}deg`,
                }}
              >
                <Cap />
              </div>
            ),
          )}
          <CapBurst />
        </div>
      }
      words={
        <h2 className={screenStyles.name} style={fittingWords(texts.levelUp.text(level))}>
          {texts.levelUp.text(level)}
        </h2>
      }
    >
      <p className={styles.next}>{texts.levelUp.next(remainingExperience, level + 1)}</p>
      <ProgressBar ratio={levelProgress} ariaLabel={texts.newBeer.level(level)} />
      <div className={styles.path}>
        <ButtonLink variant="secondary" to={myLevelPath}>
          {texts.levelUp.seePath}
        </ButtonLink>
      </div>
      <OutcomeActions beerId={beerId} onScanAgain={onScanAgain} />
    </OutcomeScreen>
  )
}
