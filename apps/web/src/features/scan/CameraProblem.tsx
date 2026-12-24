import { CameraOff, CircleHelp } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { BarcodeCard } from './BarcodeCard'
import { HeroFrame } from './HeroFrame'
import { ReadCodePhoto } from './ReadCodePhoto'
import { ScanPicture } from './ScanPicture'
import type { ScannerError } from './useBarcodeScanner'

type CameraProblemProps = {
  readonly error: ScannerError
  readonly sending: boolean
  readonly onRetry: () => void
  readonly onType: () => void
  readonly onCode: (gtin: Gtin) => void
}

export function CameraProblem({ error, sending, onRetry, onType, onCode }: CameraProblemProps) {
  const texts = useTexts()
  const isReader = error === 'reader-failed'
  const retry = { label: texts.common.retry, act: onRetry }
  const type = { label: texts.typeCode.title, act: onType }
  const [first, last] = isReader ? [type, retry] : [retry, type]
  return (
    <MessageScreen
      tone="error"
      title={texts.scan.errors[error].title}
      description={texts.scan.errors[error].description}
      picture={
        <ScanPicture
          icon={isReader ? CircleHelp : CameraOff}
          tone="red"
          capPosition={isReader ? 'below' : 'corner'}
        >
          {isReader ? <BarcodeCard /> : <HeroFrame muted />}
        </ScanPicture>
      }
    >
      <Button fullWidth onClick={first.act}>
        {first.label}
      </Button>
      <ReadCodePhoto sending={sending} onCode={onCode} />
      <Button variant="ghost" fullWidth onClick={last.act}>
        {last.label}
      </Button>
    </MessageScreen>
  )
}
