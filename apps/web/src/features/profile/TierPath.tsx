import { clsx } from 'clsx'
import { Check, LockKeyhole } from 'lucide-react'
import type { Profile, TierStep } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { isReached, nextTierOf } from './tiers'
import styles from './TierPath.module.css'

type TierPathProps = {
  readonly profile: Profile
  readonly level: number
  readonly tiers: readonly TierStep[]
}

export function TierPath({ profile, level, tiers }: TierPathProps) {
  const texts = useTexts()
  const next = nextTierOf(tiers)
  return (
    <ol className={styles.path} aria-label={texts.tiers.path}>
      {tiers.map((step) => {
        const reached = isReached(step)
        const isNext = step === next
        const isLocked = !reached && !isNext
        return (
          <li
            key={step.tier}
            className={clsx(
              styles.step,
              reached && styles.reached,
              isNext && styles.next,
              isLocked && styles.locked,
            )}
          >
            {isNext && (
              <span className={styles.here} aria-hidden="true">
                <Cap>{level}</Cap>
              </span>
            )}
            <span className={styles.badge}>
              {isLocked ? (
                <Badge color={profile.badgeColor} tier={step.tier} />
              ) : (
                <MemberBadge member={{ ...profile, tier: step.tier }} />
              )}
            </span>
            <span className={styles.line}>
              <span className={styles.words}>
                <strong className={styles.name}>{texts.tiers.names[step.tier]}</strong>
                <span>{texts.newBeer.level(step.level)}</span>
              </span>
              {isNext && (
                <strong className={styles.remaining}>
                  {texts.newBeer.remaining(step.remainingExperience)}
                </strong>
              )}
            </span>
            {reached && (
              <Check className={styles.check} role="img" aria-label={texts.tiers.reached} />
            )}
            {isLocked && (
              <LockKeyhole className={styles.lock} role="img" aria-label={texts.tiers.locked} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
