import { AdvancedSeries } from '@/features/series/AdvancedSeries'
import { Card } from '@/shared/components/Card/Card'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { isOwned, type AdditionStep } from './beerAnswer'
import { EarnedExperience } from './EarnedExperience'
import { FirstTimes } from './FirstTimes'
import styles from './Gains.module.css'
import { hasDetails } from './hasDetails'

type GainsProps = {
  readonly answer: AdditionStep
  readonly format: BeerFormat | null
}

export function Gains({ answer, format }: GainsProps) {
  const { newBeer } = useTexts()
  const { earnedExperience, progress } = answer
  const isAlreadyThere =
    answer.outcome === 'otherFormatOwned' &&
    answer.beer.formats.some((owned) => owned.format === format)
  if (isAlreadyThere) return null
  const isEarned = isOwned(answer)
  const earned = (
    <EarnedExperience experience={earnedExperience} progress={progress} isEarned={isEarned} />
  )
  if (!isEarned) return earned
  const isNew = answer.outcome === 'newBeer'
  return (
    <Card className={styles.gains}>
      {isNew && hasDetails(answer.newTraits, answer.discovered) && (
        <FirstTimes
          isDiscovery={answer.discovered}
          newTraits={answer.newTraits}
          experienceGains={answer.experienceGains}
        />
      )}
      {earned}
      <ProgressBar ratio={progress.levelProgress} ariaLabel={newBeer.level(progress.level)} />
      {isNew && <AdvancedSeries beer={answer.beer} />}
    </Card>
  )
}
