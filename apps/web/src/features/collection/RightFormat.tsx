import { WhichFormat } from '@/features/beers/WhichFormat'
import { problemText } from '@/shared/api/problem'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { useFormatCorrection } from './useFormatCorrection'

type RightFormatProps = {
  readonly code: string
  readonly beerName: string
  readonly format: BeerFormat
  readonly onCorrected: (right: BeerFormat) => void
  readonly onBack: () => void
}

export function RightFormat({ code, beerName, format, onCorrected, onBack }: RightFormatProps) {
  const texts = useTexts()
  const correction = useFormatCorrection(code)
  const correct = (right: BeerFormat) => {
    if (right === format) onBack()
    else correction.mutate(right, { onSuccess: () => onCorrected(right) })
  }
  return (
    <WhichFormat
      beerName={beerName}
      info={{
        ariaLabel: texts.common.about(texts.whichFormat.title),
        text: texts.rightFormat.text,
      }}
      initialFormat={format}
      isSending={correction.isPending}
      problem={problemText(correction.error, texts)}
      onChoose={correct}
      onBack={onBack}
    />
  )
}
