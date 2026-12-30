import { CircleHelp, WifiOff } from 'lucide-react'
import { problemTitle, type Problem } from '@/shared/api/problem'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
import { useVibrationWhen } from '@/shared/feedback/useVibrationWhen'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { BarcodeCard } from './BarcodeCard'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import { ScanPicture } from './ScanPicture'

function messageOf(problem: Problem, texts: Texts) {
  if (problem === 'tooManyCalls') {
    return { title: texts.outage.title, description: texts.errors.tooManyCalls }
  }
  return {
    title: problemTitle(problem, texts),
    description: problem === 'offline' ? texts.scan.offlineHint : undefined,
  }
}

type RetryProps = {
  readonly problem: Problem
  readonly isRetrying: boolean
  readonly onRetry: () => void
  readonly onScanAgain: () => void
}

type ScanProblemProps = RetryProps & { readonly gtin: Gtin }

export function ScanProblem({ gtin, problem, isRetrying, onRetry, onScanAgain }: ScanProblemProps) {
  const texts = useTexts()
  useVibrationWhen(!isRetrying, 'refused')
  return (
    <MessageScreen
      tone="error"
      {...messageOf(problem, texts)}
      titleRef={arriveAtTop}
      picture={
        <ScanPicture
          icon={problem === 'offline' ? WifiOff : CircleHelp}
          tone="red"
          capPosition="below"
        >
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <Button fullWidth loading={isRetrying} onClick={onRetry}>
        {texts.common.retry}
      </Button>
      <Button variant="secondary" fullWidth onClick={onScanAgain}>
        {texts.scan.again}
      </Button>
    </MessageScreen>
  )
}

type AdditionProblemProps = RetryProps & { readonly beerId: string }

export function AdditionProblem({
  beerId,
  problem,
  isRetrying,
  onRetry,
  onScanAgain,
}: AdditionProblemProps) {
  const texts = useTexts()
  useVibrationWhen(!isRetrying, 'refused')
  return (
    <>
      <Card className={screenStyles.note}>
        <p role="alert">
          {problem === 'offline' ? texts.scan.offlineAdditionHint : problemTitle(problem, texts)}
        </p>
      </Card>
      <OutcomeActions
        beerId={beerId}
        isAdded={false}
        isSending={isRetrying}
        main={
          <Button fullWidth loading={isRetrying} onClick={onRetry}>
            {texts.common.retry}
          </Button>
        }
        onScanAgain={onScanAgain}
      />
    </>
  )
}
