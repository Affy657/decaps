import { Check } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { BarcodeCard } from './BarcodeCard'
import { ScanPicture } from './ScanPicture'

type CorrectedProps = {
  readonly gtin: Gtin
  readonly title: string
  readonly text: string
  readonly onScanAgain: () => void
}

export function Corrected({ gtin, title, text, onScanAgain }: CorrectedProps) {
  const { newBeer } = useTexts()
  return (
    <MessageScreen
      title={title}
      titleRef={arriveAtTop}
      description={text}
      picture={
        <ScanPicture icon={Check} capPosition="below">
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <ButtonLink to={PATHS.collection}>{newBeer.seeCollection}</ButtonLink>
      <Button variant="ghost" onClick={onScanAgain}>
        {newBeer.scanAnother}
      </Button>
    </MessageScreen>
  )
}
