import { Zap } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  factsOfExtra,
  picturedExtra,
  toCollectedExtra,
  type CollectedExtra,
  type ExtraOpinion,
} from '@/features/extras/collectedExtra'
import { ExtraOpinionCard } from '@/features/extras/ExtraOpinionCard'
import { KeptOpinion } from '@/features/extras/KeptOpinion'
import { useKeepExtra } from '@/features/extras/useExtras'
import type { Extra } from '@/shared/api/client'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { vibrate } from '@/shared/feedback/vibrations'
import { fittingInCap, fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { CountCap } from './CountCap'
import styles from './OutcomeActions.module.css'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import stampStyles from './ScannedExtra.module.css'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

const NO_OPINION: ExtraOpinion = { rating: null, liked: false }

function Stamp() {
  const { extras } = useTexts()
  return (
    <span className={stampStyles.stamp} style={fittingInCap(extras.title)}>
      <Zap className={stampStyles.icon} aria-hidden="true" />
      {extras.title}
    </span>
  )
}

type ActionsProps = { readonly main: ReactNode; readonly onScanAgain: () => void }

function Actions({ main, onScanAgain }: ActionsProps) {
  const { newBeer } = useTexts()
  return (
    <>
      <div className={styles.main}>{main}</div>
      <div className={styles.others}>
        <Button variant="secondary" onClick={onScanAgain}>
          {newBeer.scanAnother}
        </Button>
      </div>
    </>
  )
}

function SeeExtras({ onScanAgain }: { readonly onScanAgain: () => void }) {
  const { extras } = useTexts()
  return (
    <Actions
      main={<ButtonLink to={PATHS.extras}>{extras.seeAll}</ButtonLink>}
      onScanAgain={onScanAgain}
    />
  )
}

type ScannedExtraProps = {
  readonly answer: AnswerTo<'notABeer'>
  readonly isNeverSeen: boolean
  readonly onScanAgain: () => void
}

type KnownExtraProps = {
  readonly owned: CollectedExtra
  readonly isNeverSeen: boolean
  readonly onScanAgain: () => void
}

function KnownExtra({ owned, isNeverSeen, onScanAgain }: KnownExtraProps) {
  const { extras } = useTexts()
  const newCanText = owned.extra.ownPhoto === null ? extras.wink : extras.toCheck
  return (
    <>
      <Card className={screenStyles.note}>
        {isNeverSeen ? newCanText : extras.addedOn(new Date(owned.addedAt))}
      </Card>
      <KeptOpinion owned={owned} />
      <SeeExtras onScanAgain={onScanAgain} />
    </>
  )
}

type ExtraToAddProps = {
  readonly extra: Extra
  readonly keep: ReturnType<typeof useKeepExtra>
  readonly onScanAgain: () => void
}

function ExtraToAdd({ extra, keep, onScanAgain }: ExtraToAddProps) {
  const texts = useTexts()
  const [opinion, setOpinion] = useState(NO_OPINION)
  const problem = problemText(keep.error, texts)
  const add = () =>
    keep.mutate({ id: extra.id, ...opinion }, { onSuccess: () => vibrate('success') })
  return (
    <>
      <Card className={screenStyles.note}>
        {problem === undefined ? texts.extras.wink : <span role="alert">{problem}</span>}
      </Card>
      <div inert={keep.isPending}>
        <ExtraOpinionCard opinion={opinion} onChange={setOpinion} />
      </div>
      <Actions
        main={
          <Button fullWidth loading={keep.isPending} onClick={add}>
            {texts.extras.add}
          </Button>
        }
        onScanAgain={onScanAgain}
      />
    </>
  )
}

function stepOf(isAdded: boolean, isKnown: boolean) {
  if (isAdded) return 'added'
  return isKnown ? 'known' : 'toAdd'
}

export function ScannedExtra({ answer, isNeverSeen, onScanAgain }: ScannedExtraProps) {
  const texts = useTexts()
  const keep = useKeepExtra()
  const { extra, owned } = answer
  const known = owned === null ? null : toCollectedExtra(owned)
  const step = stepOf(keep.isSuccess, known !== null)
  const titles = {
    added: texts.extras.added,
    known: isNeverSeen ? texts.extras.notABeer : texts.extras.stillNotABeer,
    toAdd: texts.extras.notABeer,
  }
  return (
    <OutcomeScreen
      step={step}
      short
      title={titles[step]}
      stage={
        <StagedBeer
          beer={picturedExtra(extra)}
          format={extra.format}
          cap={
            keep.isSuccess ? (
              <CountCap count={keep.data.length} noun={texts.extras.noun} />
            ) : (
              <Stamp />
            )
          }
          capKey={step}
          capTone="red"
          mood={keep.isPending ? 'waiting' : undefined}
        />
      }
      words={
        <>
          <h2 className={screenStyles.name} style={fittingWords(extra.name)}>
            {extra.name}
          </h2>
          <p>{factsOfExtra(extra, texts)}</p>
        </>
      }
    >
      {step === 'added' && (
        <>
          <Card className={screenStyles.note}>{texts.extras.noExperience}</Card>
          <SeeExtras onScanAgain={onScanAgain} />
        </>
      )}
      {step === 'known' && known !== null && (
        <KnownExtra owned={known} isNeverSeen={isNeverSeen} onScanAgain={onScanAgain} />
      )}
      {step === 'toAdd' && <ExtraToAdd extra={extra} keep={keep} onScanAgain={onScanAgain} />}
    </OutcomeScreen>
  )
}
