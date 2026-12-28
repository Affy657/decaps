import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerWords } from './BeerWords'
import { GivenRating } from './GivenRating'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type AlreadyOwnedProps = {
  readonly answer: AnswerTo<'alreadyOwned'>
  readonly onDispute: () => void
  readonly onChangeFormat?: (() => void) | undefined
  readonly onScanAgain: () => void
}

function additionOf({ formats, addedAt }: CollectedBeer, format: string): Date {
  return new Date(formats.find((owned) => owned.format === format)?.addedAt ?? addedAt)
}

export function AlreadyOwned({ answer, ...actions }: AlreadyOwnedProps) {
  const texts = useTexts()
  const { beer, format } = answer
  return (
    <OutcomeScreen
      title={texts.alreadyOwned.title}
      stage={
        <StagedBeer
          beer={beer}
          format={format}
          {...(beer.rating !== null && { cap: <GivenRating rating={beer.rating} /> })}
        />
      }
    >
      <BeerWords beer={beer} />
      <Card className={screenStyles.note}>{texts.alreadyOwned.text(additionOf(beer, format))}</Card>
      <OutcomeActions beerId={beer.id} {...actions} />
    </OutcomeScreen>
  )
}
