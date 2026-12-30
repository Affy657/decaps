import { Zap } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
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
import { OutcomeActions } from './OutcomeActions'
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

function SeeExtras({ onScanAgain }: { readonly onScanAgain: () => void }) {
  const { extras } = useTexts()
  return (
    <OutcomeActions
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
  const navigate = useNavigate()
  const problem = problemText(keep.error, texts)
  const isAdding = keep.isPending || keep.isSuccess
  const openExtras = () => {
    vibrate('success')
    void navigate(PATHS.extras, { replace: true })
  }
  const add = () => keep.mutate({ id: extra.id, ...opinion }, { onSuccess: openExtras })
  return (
    <>
      <Card className={screenStyles.note}>
        {problem === undefined ? (
          <>
            <p>{texts.extras.wink}</p>
            <p>{texts.extras.noExperience}</p>
          </>
        ) : (
          <p role="alert">{problem}</p>
        )}
      </Card>
      <div inert={isAdding}>
        <ExtraOpinionCard opinion={opinion} onChange={setOpinion} />
      </div>
      <OutcomeActions
        main={
          <Button fullWidth loading={isAdding} onClick={add}>
            {texts.extras.add}
          </Button>
        }
        isSending={isAdding}
        onScanAgain={onScanAgain}
      />
    </>
  )
}

export function ScannedExtra({ answer, isNeverSeen, onScanAgain }: ScannedExtraProps) {
  const texts = useTexts()
  const keep = useKeepExtra()
  const { extra, owned } = answer
  const known = owned === null ? null : toCollectedExtra(owned)
  const isOldJoke = known !== null && !isNeverSeen
  return (
    <OutcomeScreen
      short
      title={isOldJoke ? texts.extras.stillNotABeer : texts.extras.notABeer}
      stage={
        <StagedBeer
          beer={picturedExtra(extra)}
          format={extra.format}
          cap={<Stamp />}
          capTone="red"
          mood={keep.isPending || keep.isSuccess ? 'waiting' : undefined}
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
      {known === null ? (
        <ExtraToAdd extra={extra} keep={keep} onScanAgain={onScanAgain} />
      ) : (
        <KnownExtra owned={known} isNeverSeen={isNeverSeen} onScanAgain={onScanAgain} />
      )}
    </OutcomeScreen>
  )
}
