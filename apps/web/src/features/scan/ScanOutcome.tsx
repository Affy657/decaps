import { CircleHelp, WifiOff } from 'lucide-react'
import { NewBeer } from '@/features/beers/NewBeer'
import type { LookupProblem, useBeerByCode } from '@/features/beers/useBeerByCode'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { BarcodeCard } from './BarcodeCard'
import { ScanPicture } from './ScanPicture'

type ScanOutcomeProps = {
  readonly gtin: Gtin
  readonly lookup: ReturnType<typeof useBeerByCode>
  readonly onScanAgain: () => void
}

function problemTitle(problem: LookupProblem, texts: Texts): string {
  if (problem === 'offline' || problem === 'serverDown') return texts.scan[problem]
  return texts.errors[problem]
}

export function ScanOutcome({ gtin, lookup, onScanAgain }: ScanOutcomeProps) {
  const texts = useTexts()
  const { beer, problem, isRetrying, retry } = lookup

  if (beer) return <NewBeer beer={beer} onScanAgain={onScanAgain} />
  if (problem === null) {
    return (
      <MessageScreen
        title={texts.errors.unknownGtin}
        titleRef={focusOnMount}
        picture={
          <ScanPicture icon={CircleHelp} capPosition="below">
            <BarcodeCard gtin={gtin} />
          </ScanPicture>
        }
      >
        <Button fullWidth onClick={onScanAgain}>
          {texts.scan.again}
        </Button>
      </MessageScreen>
    )
  }
  const isOffline = problem === 'offline'
  return (
    <MessageScreen
      tone="error"
      title={problemTitle(problem, texts)}
      titleRef={focusOnMount}
      {...(isOffline && { description: texts.scan.offlineHint })}
      picture={
        <ScanPicture icon={isOffline ? WifiOff : CircleHelp} tone="red" capPosition="below">
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <Button fullWidth loading={isRetrying} onClick={retry}>
        {texts.common.retry}
      </Button>
      <Button variant="secondary" fullWidth onClick={onScanAgain}>
        {texts.scan.again}
      </Button>
    </MessageScreen>
  )
}
