import { useState } from 'react'
import { formatInSentence } from '@/features/collection/formatName'
import { RightFormat } from '@/features/collection/RightFormat'
import { BackStep } from '@/shared/BackStep'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { Corrected } from './Corrected'

type WrongFormatProps = {
  readonly gtin: Gtin
  readonly beerName: string
  readonly format: BeerFormat
  readonly onBack: () => void
  readonly onScanAgain: () => void
}

export function WrongFormat({ gtin, beerName, format, onBack, onScanAgain }: WrongFormatProps) {
  const texts = useTexts()
  const [right, setRight] = useState<BeerFormat | null>(null)
  if (right !== null) {
    return (
      <Corrected
        gtin={gtin}
        title={texts.wrongBeer.correctedTitle}
        text={texts.rightFormat.corrected(beerName, formatInSentence(right, texts))}
        onScanAgain={onScanAgain}
      />
    )
  }
  return (
    <>
      <BackStep onBack={onBack} />
      <RightFormat
        code={gtin}
        beerName={beerName}
        format={format}
        onCorrected={setRight}
        onBack={onBack}
      />
    </>
  )
}
