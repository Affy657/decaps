import type { Collection } from '@/features/collection/collectedBeer'
import type { Profile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { useTexts } from '@/shared/i18n/useTexts'
import { GainList } from './GainList'
import styles from './LevelDetails.module.css'
import { MyFirstTimes } from './MyFirstTimes'
import { TierPath } from './TierPath'

export type LevelDetailsProps = Pick<
  Collection,
  'progress' | 'tiers' | 'firstTimes' | 'experienceGains'
> & {
  readonly profile: Profile
}

export function LevelDetails({
  profile,
  progress,
  tiers,
  firstTimes,
  experienceGains,
}: LevelDetailsProps) {
  const texts = useTexts()
  const { experience, level, levelProgress, remainingExperience, tier } = progress
  return (
    <div className={styles.details}>
      <div className={styles.current}>
        <MemberBadge member={{ ...profile, tier }} />
        <div className={styles.progress}>
          <p className={styles.line}>
            <strong className={styles.experience}>
              <RisingNumber name="experience" value={experience} write={texts.myLevel.experience} />
            </strong>
            {tier !== null && <span>{texts.tiers.capsules[tier]}</span>}
          </p>
          <ProgressBar ratio={levelProgress} ariaLabel={texts.newBeer.level(level)} />
          <p>{texts.levelUp.next(remainingExperience, level + 1)}</p>
        </div>
      </div>
      <TierPath profile={profile} tiers={tiers} />
      <GainList gains={experienceGains} />
      <MyFirstTimes firstTimes={firstTimes} gains={experienceGains} />
    </div>
  )
}
