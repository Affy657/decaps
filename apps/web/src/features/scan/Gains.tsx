import type { BeerFormat } from '@/shared/domain/format'
import { EarnedExperience } from './EarnedExperience'
import { FirstTimes } from './FirstTimes'
import { hasDetails } from './hasDetails'
import type { AdditionStep } from './beerAnswer'

type GainsProps = {
  readonly answer: AdditionStep
  readonly format: BeerFormat | null
}

export function Gains({ answer, format }: GainsProps) {
  const { outcome, earnedExperience, progress } = answer
  const isAlreadyThere =
    outcome === 'otherFormatOwned' && answer.beer.formats.some((owned) => owned.format === format)
  if (isAlreadyThere) return null
  const isDiscovery = outcome === 'newBeer' && answer.discovered
  return (
    <>
      {'newTraits' in answer && hasDetails(answer.newTraits, isDiscovery) && (
        <FirstTimes
          isDiscovery={isDiscovery}
          newTraits={answer.newTraits}
          experienceGains={answer.experienceGains}
        />
      )}
      <EarnedExperience key={outcome} experience={earnedExperience} progress={progress} />
    </>
  )
}
