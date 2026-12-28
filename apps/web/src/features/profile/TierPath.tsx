import { clsx } from 'clsx'
import { Check, LockKeyhole } from 'lucide-react'
import type { Profile, TierStep } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { useTexts } from '@/shared/i18n/useTexts'
import { isReached, nextTierOf } from './tiers'
import styles from './TierPath.module.css'

type TierPathProps = {
  readonly profile: Profile
  readonly tiers: readonly TierStep[]
}

export function TierPath({ profile, tiers }: TierPathProps) {
  const texts = useTexts()
  const next = nextTierOf(tiers)
  return (
    <section className={styles.tiers}>
      <div className={styles.heading}>
        <h3 className={styles.title}>{texts.tiers.path}</h3>
        <strong className={styles.count}>
          {texts.firstTimes.outOf(tiers.filter(isReached).length, tiers.length)}
        </strong>
      </div>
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
              <span className={styles.badge}>
                {isLocked ? (
                  <Badge color={profile.badgeColor} tier={step.tier} />
                ) : (
                  <MemberBadge member={{ ...profile, tier: step.tier }} />
                )}
                {reached && (
                  <span className={styles.mark}>
                    <Check role="img" aria-label={texts.tiers.reached} />
                  </span>
                )}
                {isLocked && (
                  <span className={styles.mark}>
                    <LockKeyhole role="img" aria-label={texts.tiers.locked} />
                  </span>
                )}
              </span>
              <strong className={styles.name}>{texts.tiers.names[step.tier]}</strong>
              <span>{texts.newBeer.level(step.level)}</span>
              {isNext && (
                <strong className={styles.remaining}>
                  {texts.newBeer.remaining(step.remainingExperience)}
                </strong>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
