import { X } from 'lucide-react'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useVibrationWhen } from '@/shared/feedback/useVibrationWhen'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { phraseOf, type OtherProduct } from './otherProduct'
import { ProductDrawing } from './ProductDrawing'
import { ScanPicture } from './ScanPicture'

export type OtherProductScreenProps = {
  readonly product: OtherProduct
  readonly scanId: string
  readonly texts: PageTexts['otherProducts']
  readonly onBeer: () => void
  readonly onScanAgain: () => void
}

export function OtherProductScreen({
  product: { kind, isSure },
  scanId,
  texts,
  onBeer,
  onScanAgain,
}: OtherProductScreenProps) {
  const { newBeer, pack } = useTexts()
  const { drawing, title, phrases } = texts.kinds[kind]
  useVibrationWhen(true, 'refused')
  return (
    <MessageScreen
      title={title}
      titleRef={arriveAtTop}
      description={phraseOf(phrases, scanId)}
      picture={
        <ScanPicture icon={X} tone="red" straight landing>
          <ProductDrawing kind={kind} label={drawing} />
        </ScanPicture>
      }
    >
      <Button fullWidth onClick={onScanAgain}>
        {pack.scanBeer}
      </Button>
      {isSure ? (
        <ButtonLink variant="ghost" to={PATHS.collection}>
          {newBeer.seeCollection}
        </ButtonLink>
      ) : (
        <Button variant="ghost" onClick={onBeer}>
          {texts.isBeer}
        </Button>
      )}
    </MessageScreen>
  )
}
