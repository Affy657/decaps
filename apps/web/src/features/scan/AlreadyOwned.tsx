import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import type { AnswerTo } from './useScan'

function additionOf({ formats, addedAt }: CollectedBeer, format: string): Date {
  return new Date(formats.find((owned) => owned.format === format)?.addedAt ?? addedAt)
}

type AlreadyOwnedProps = {
  readonly answer: AnswerTo<'alreadyOwned'>
  readonly onScanAgain: () => void
}

export function AlreadyOwned({ answer, onScanAgain }: AlreadyOwnedProps) {
  const { alreadyOwned } = useTexts()
  const { beer, format } = answer
  return (
    <>
      <Card className={screenStyles.note}>{alreadyOwned.text(additionOf(beer, format))}</Card>
      <OutcomeActions beerId={beer.id} onScanAgain={onScanAgain} />
    </>
  )
}
