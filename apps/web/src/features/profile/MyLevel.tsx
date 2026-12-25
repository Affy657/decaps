import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import type { Collection } from '@/features/collection/collectedBeer'
import type { ExperienceGains, Profile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { LEVEL_KEY } from '@/shared/paths'
import { MyFirstTimes } from './MyFirstTimes'
import styles from './MyLevel.module.css'
import { TierPath } from './TierPath'
import { nextTierOf } from './tiers'

type MyLevelProps = Pick<Collection, 'progress' | 'tiers' | 'firstTimes' | 'experienceGains'> & {
  readonly profile: Profile
}

const GAINS = [
  'newBeer',
  'discoveredBeer',
  'newFormat',
  'newColor',
  'newStyle',
  'newBrand',
  'newCode',
  'correction',
] as const satisfies readonly (keyof ExperienceGains)[]

function LevelDetails({ profile, progress, tiers, firstTimes, experienceGains }: MyLevelProps) {
  const { common, levelUp, myLevel, newBeer } = useTexts()
  const { experience, level, levelProgress, remainingExperience } = progress
  return (
    <div className={styles.details}>
      <div className={styles.total}>
        <p className={styles.experience}>{myLevel.total(experience)}</p>
        <ProgressBar ratio={levelProgress} ariaLabel={newBeer.level(level)} />
        <p>{levelUp.next(remainingExperience, level + 1)}</p>
      </div>
      <TierPath profile={profile} level={level} tiers={tiers} />
      <MyFirstTimes {...firstTimes} />
      <section>
        <InfoBubble ariaLabel={common.about(myLevel.gains)} text={myLevel.rules}>
          <h3 className={styles.title}>{myLevel.gains}</h3>
        </InfoBubble>
        <ul className={styles.gains} aria-label={myLevel.gains}>
          {GAINS.map((gain) => (
            <li key={gain} className={styles.gain}>
              <span>{myLevel[gain]}</span>
              <strong className={styles.earned}>{newBeer.earned(experienceGains[gain])}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export function MyLevel(props: MyLevelProps) {
  const { common, myLevel, newBeer, tiers } = useTexts()
  const [address, setAddress] = useSearchParams()
  const [open, setOpen] = useState(address.has(LEVEL_KEY))
  const { experience, level, levelProgress, remainingExperience } = props.progress
  const words = newBeer.level(level)
  const total = myLevel.experience(experience)
  const remaining = newBeer.remaining(remainingExperience)
  const next = nextTierOf(props.tiers)
  const label = [
    words,
    total,
    remaining,
    ...(next ? [tiers.next(tiers.names[next.tier], next.level)] : []),
  ].join(', ')
  const close = () => {
    setOpen(false)
    if (address.has(LEVEL_KEY)) setAddress({}, { replace: true, preventScrollReset: true })
  }
  return (
    <>
      <button
        type="button"
        className={styles.level}
        data-surface="light"
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        <span className={styles.line}>
          <strong className={styles.number}>{words}</strong>
          <strong className={styles.earned}>{total}</strong>
        </span>
        <ProgressBar ratio={levelProgress} ariaLabel={words} />
        <span className={styles.line}>
          {remaining}
          {next && (
            <span className={styles.next}>
              <MemberBadge member={{ ...props.profile, tier: next.tier }} />
              {tiers.at(next.level)}
            </span>
          )}
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </span>
      </button>
      <Sheet open={open} title={words} closeLabel={common.close} onClose={close}>
        <LevelDetails {...props} />
      </Sheet>
    </>
  )
}
