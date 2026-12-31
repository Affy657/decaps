import { clsx } from 'clsx'
import { useState, type AnimationEvent } from 'react'
import type { Recap, Tier } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { CapBurst } from '@/shared/components/CapBurst/CapBurst'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { fittingInCap } from '@/shared/fittingWords'
import { useMoments } from '@/shared/feedback/useMoments'
import { useTexts } from '@/shared/i18n/useTexts'
import { levelFills } from './levelFills'
import { LEVEL_REACHED } from './moments'
import styles from './RisenLevel.module.css'

type LevelCapProps = {
  readonly level: number
  readonly tier: Tier | null
}

function LevelCap({ level, tier }: LevelCapProps) {
  return (
    <Cap tier={tier}>
      <span className={styles.number} style={fittingInCap(String(level))}>
        {level}
      </span>
    </Cap>
  )
}

function ReachedCap(props: LevelCapProps) {
  const land = useMoments(LEVEL_REACHED)
  return (
    <>
      <span className={styles.slapped} onAnimationStart={land}>
        <LevelCap {...props} />
      </span>
      <CapBurst />
    </>
  )
}

export function RisenLevel({ recap }: { readonly recap: Recap }) {
  const { levelUp, newBeer, tiers } = useTexts()
  const { progressBefore, progress } = recap
  const [step, setStep] = useState(0)
  const fills = levelFills(recap)
  const fill = fills[step] ?? { level: progress.level, from: 0, to: progress.levelProgress }
  const isReached = step > 0
  const isLast = step === fills.length - 1
  const gainedTier = isReached && progress.tier !== progressBefore.tier ? progress.tier : null
  const showNext = ({ target, currentTarget }: AnimationEvent) => {
    if (target !== currentTarget && !isLast) setStep(step + 1)
  }
  return (
    <div className={styles.level}>
      <span className={styles.cap} aria-hidden="true">
        {isReached ? (
          <ReachedCap level={fill.level} tier={gainedTier} />
        ) : (
          <LevelCap level={fill.level} tier={null} />
        )}
      </span>
      <div className={styles.words}>
        {gainedTier !== null && <span>{tiers.capsules[gainedTier]}</span>}
        <strong className={styles.name}>
          {isReached ? levelUp.text(fill.level) : newBeer.level(fill.level)}
        </strong>
        <div
          key={step}
          className={isReached ? styles.nextFill : styles.fill}
          onAnimationEnd={showNext}
        >
          <ProgressBar from={fill.from} ratio={fill.to} ariaLabel={newBeer.level(fill.level)} />
        </div>
        <small className={clsx(styles.next, !isLast && styles.notYet)}>
          {levelUp.next(progress.remainingExperience, progress.level + 1)}
        </small>
      </div>
    </div>
  )
}
