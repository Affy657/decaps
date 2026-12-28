import { Hourglass } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Gtin } from '@/shared/domain/gtin'
import type { ScannedBeer } from '@/shared/api/client'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useVibrationWhen } from '@/shared/feedback/useVibrationWhen'
import { useTexts } from '@/shared/i18n/useTexts'
import { useSecondsUntil } from '@/shared/useSecondsUntil'
import { BarcodeCard } from './BarcodeCard'
import { BeerWords } from './BeerWords'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import { ScanPicture } from './ScanPicture'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type NextAdditionProps = {
  readonly at: number
  readonly isRetrying: boolean
  readonly onRetry: () => void
}

function NextAddition({ at, isRetrying, onRetry }: NextAdditionProps) {
  const { common, limitReached } = useTexts()
  const seconds = useSecondsUntil(at)
  if (seconds === 0) {
    return (
      <Button variant="secondary" fullWidth loading={isRetrying} onClick={onRetry}>
        {common.retry}
      </Button>
    )
  }
  return (
    <Card className={screenStyles.note}>
      <InfoBubble ariaLabel={common.about(limitReached.name)} text={limitReached.rule}>
        {limitReached.nextAddition(seconds)}
      </InfoBubble>
    </Card>
  )
}

type PicturedProps = {
  readonly beer: ScannedBeer | null
  readonly gtin: Gtin
  readonly children: ReactNode
}

function RefusedBeer({ beer, gtin, children }: PicturedProps) {
  const texts = useTexts()
  if (!beer?.format) {
    return (
      <MessageScreen
        title={texts.limitReached.title}
        titleRef={arriveAtTop}
        description={beer?.name}
        picture={
          <ScanPicture icon={Hourglass} capPosition="below">
            <BarcodeCard gtin={gtin} />
          </ScanPicture>
        }
      >
        {children}
      </MessageScreen>
    )
  }
  return (
    <OutcomeScreen
      short
      title={texts.limitReached.title}
      stage={<StagedBeer beer={beer} format={beer.format} />}
    >
      <BeerWords beer={beer} />
      {children}
    </OutcomeScreen>
  )
}

type LimitReachedProps = {
  readonly gtin: Gtin
  readonly answer: AnswerTo<'limitReached'>
  readonly isRetrying: boolean
  readonly onRetry: () => void
  readonly onScanAgain: () => void
}

export function LimitReached({ gtin, answer, onScanAgain, ...retry }: LimitReachedProps) {
  const { scannedBeer, nextAdditionAt } = answer
  useVibrationWhen(!retry.isRetrying, 'refused')
  return (
    <RefusedBeer beer={scannedBeer} gtin={gtin}>
      <NextAddition key={nextAdditionAt} at={nextAdditionAt} {...retry} />
      <OutcomeActions
        {...(scannedBeer !== null && { beerId: scannedBeer.id })}
        onScanAgain={onScanAgain}
      />
    </RefusedBeer>
  )
}
