import { formatInSentence } from '@/features/collection/formatName'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { AddActions, type Addition } from './AddActions'
import screenStyles from './OutcomeScreen.module.css'
import { OwnedScreen } from './OwnedScreen'
import type { AnswerTo } from './useScan'

type OtherFormatOwnedProps = Addition & {
  readonly answer: AnswerTo<'otherFormatOwned'>
}

export function OtherFormatOwned({ answer, ...actions }: OtherFormatOwnedProps) {
  const texts = useTexts()
  const { beer, format } = answer
  return (
    <OwnedScreen beer={beer} format={format}>
      {format !== null && (
        <Card className={screenStyles.note}>
          {texts.alreadyOwned.missingFormat(formatInSentence(format, texts))}
        </Card>
      )}
      <AddActions beerId={beer.id} label={texts.alreadyOwned.addFormat} {...actions} />
    </OwnedScreen>
  )
}
