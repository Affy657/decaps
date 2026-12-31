import { Hourglass } from 'lucide-react'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
import { useVibrationWhen } from '@/shared/feedback/useVibrationWhen'
import { useTexts } from '@/shared/i18n/useTexts'
import { useSecondsUntil } from '@/shared/useSecondsUntil'
import { BarcodeCard } from './BarcodeCard'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import { ScanPicture } from './ScanPicture'

type NextAdditionProps = {
  readonly at: number
  readonly beerId?: string | undefined
  readonly isRetrying: boolean
  readonly onRetry: () => void
  readonly onScanAgain: () => void
}

function Countdown({ at, beerId, isRetrying, onRetry, onScanAgain }: NextAdditionProps) {
  const { common, limitReached } = useTexts()
  const seconds = useSecondsUntil(at)
  if (seconds === 0) {
    return (
      <OutcomeActions
        beerId={beerId}
        isAdded={false}
        isSending={isRetrying}
        main={
          <Button fullWidth loading={isRetrying} onClick={onRetry}>
            {common.retry}
          </Button>
        }
        onScanAgain={onScanAgain}
      />
    )
  }
  return (
    <>
      <Card className={screenStyles.note}>
        <WithInfo info={{ title: limitReached.name, text: limitReached.rule }}>
          {limitReached.nextAddition(seconds)}
        </WithInfo>
      </Card>
      <OutcomeActions beerId={beerId} isAdded={false} onScanAgain={onScanAgain} />
    </>
  )
}

export function NextAddition(props: NextAdditionProps) {
  useVibrationWhen(!props.isRetrying, 'refused')
  return <Countdown key={props.at} {...props} />
}

type LimitReachedProps = Omit<NextAdditionProps, 'beerId'> & { readonly gtin: Gtin }

export function LimitReached({ gtin, ...addition }: LimitReachedProps) {
  const { limitReached } = useTexts()
  return (
    <MessageScreen
      title={limitReached.title}
      titleRef={arriveAtTop}
      picture={
        <ScanPicture icon={Hourglass} capPosition="below">
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <NextAddition {...addition} />
    </MessageScreen>
  )
}
