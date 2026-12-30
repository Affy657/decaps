import { AdvancedSeries } from '@/features/series/AdvancedSeries'
import { Card } from '@/shared/components/Card/Card'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerIdOf, isNew, isOwned, progressOf, type AdditionStep } from './beerAnswer'
import { EarnedExperience } from './EarnedExperience'
import { FirstTimes } from './FirstTimes'
import styles from './Gains.module.css'
import { hasDetails } from './hasDetails'

type GainsProps = {
  readonly answer: AdditionStep
  readonly format: BeerFormat | null
}

const hasFormat = (answer: AdditionStep, format: BeerFormat | null) =>
  answer.outcome === 'otherFormatOwned' &&
  answer.beer.formats.some((owned) => owned.format === format)

export function Gains({ answer, format }: GainsProps) {
  const { newBeer } = useTexts()
  if (hasFormat(answer, format)) return null
  const { earnedExperience } = answer
  const progress = progressOf(answer)
  return (
    <Card className={styles.gains}>
      {isNew(answer) && hasDetails(answer.newTraits, answer.discovered) && (
        <FirstTimes
          isDiscovery={answer.discovered}
          newTraits={answer.newTraits}
          experienceGains={answer.experienceGains}
        />
      )}
      <EarnedExperience experience={earnedExperience} progress={progress} />
      <ProgressBar ratio={progress.levelProgress} ariaLabel={newBeer.level(progress.level)} />
      {isNew(answer) && <AdvancedSeries beerId={beerIdOf(answer)} isOwned={isOwned(answer)} />}
    </Card>
  )
}
