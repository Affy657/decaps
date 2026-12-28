import { formatInSentence } from '@/features/collection/formatName'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { AddActions, type Addition } from './AddActions'
import { BeerWords } from './BeerWords'
import { GivenRating } from './GivenRating'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type OtherFormatOwnedProps = Addition & {
  readonly answer: AnswerTo<'otherFormatOwned'>
}

export function OtherFormatOwned({ answer, ...actions }: OtherFormatOwnedProps) {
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
      {format !== null && (
        <Card className={screenStyles.note}>
          {texts.alreadyOwned.missingFormat(formatInSentence(format, texts))}
        </Card>
      )}
      <AddActions beerId={beer.id} label={texts.alreadyOwned.addFormat} {...actions} />
    </OutcomeScreen>
  )
}
