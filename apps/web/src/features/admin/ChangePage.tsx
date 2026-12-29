import { Check } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { BeerField, ChangeToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { Chip } from '@/shared/components/Chip/Chip'
import styles from './AdminPages.module.css'
import valueStyles from './ChangePage.module.css'
import { EntryFrame } from '@/features/beers/EntryFrame'
import { Rejection } from './Rejection'
import { ReviewFacts, Source } from './ReviewFacts'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { SideBySide } from './SideBySide'
import { useApproveChange, useRejectChange } from './useAdmin'
import { useFieldValue } from './useFieldValue'
import { useAdminTexts } from './useAdminTexts'

const REASONS = ['falseInformation', 'offensiveContent'] as const

type ValueProps = {
  readonly label: string
  readonly value: string
}

function Value({ label, value }: ValueProps) {
  const id = useId()
  return (
    <div>
      <dt id={id} className={valueStyles.label}>
        {label}
      </dt>
      <dd aria-labelledby={id} className={valueStyles.value}>
        {value}
      </dd>
    </div>
  )
}

type Correction = ChangeToCheck['corrections'][number]

type SuggestedProps = {
  readonly beer: ChangeToCheck['beer']
  readonly correction: Correction
  readonly children?: ReactNode
}

function Suggested({ beer, correction: { field, value }, children }: SuggestedProps) {
  const admin = useAdminTexts()
  const valueOf = useFieldValue(field)
  return (
    <section className={styles.details}>
      <h2 className={styles.heading}>{admin.fields[field]}</h2>
      <Card>
        <dl className={valueStyles.values}>
          <Value label={admin.currentValue} value={valueOf(beer[field])} />
          <Value label={admin.proposedValue} value={valueOf(value)} />
        </dl>
      </Card>
      {children}
    </section>
  )
}

type DecisionProps = {
  readonly field: BeerField
  readonly isAccepted: boolean
  readonly onDecide: (isAccepted: boolean) => void
}

function Decision({ field, isAccepted, onDecide }: DecisionProps) {
  const admin = useAdminTexts()
  return (
    <fieldset className={valueStyles.decision} aria-label={admin.fields[field]}>
      <Chip selected={isAccepted} onClick={() => onDecide(true)}>
        {admin.accept}
      </Chip>
      <Chip selected={!isAccepted} onClick={() => onDecide(false)}>
        {admin.reject}
      </Chip>
    </fieldset>
  )
}

type RejectChangeProps = {
  readonly change: ChangeToCheck
  readonly onHandled: () => void
}

function RejectChange({ change, onHandled }: RejectChangeProps) {
  const admin = useAdminTexts()
  const { id, corrections, member } = change
  return (
    <Rejection
      texts={corrections.length > 1 ? admin.rejectChanges : admin.rejectChange}
      member={member}
      reasons={REASONS}
      rejection={useRejectChange(id)}
      onHandled={onHandled}
    />
  )
}

function Change({ review, readAt, onHandled }: ReviewedProps<ChangeToCheck>) {
  const admin = useAdminTexts()
  const { id, beer, corrections, member, requestedAt } = review
  const [rejected, setRejected] = useState<readonly BeerField[]>([])
  const approval = useApproveChange(id)
  const accepted = corrections
    .map(({ field }) => field)
    .filter((field) => !rejected.includes(field))
  const hasSeveral = corrections.length > 1

  const decide = (field: BeerField, isAccepted: boolean) => {
    const others = rejected.filter((candidate) => candidate !== field)
    setRejected(isAccepted ? others : [...others, field])
  }
  return (
    <SideBySide
      facts={
        <ReviewFacts picture={<EntryFrame beer={beer} />} name={beer.name}>
          <Source member={member} sentAt={requestedAt} readAt={readAt} />
        </ReviewFacts>
      }
    >
      <FoamPanel>
        <div className={styles.details}>
          {corrections.map((correction) => (
            <Suggested key={correction.field} beer={beer} correction={correction}>
              {hasSeveral && (
                <Decision
                  field={correction.field}
                  isAccepted={accepted.includes(correction.field)}
                  onDecide={(isAccepted) => decide(correction.field, isAccepted)}
                />
              )}
            </Suggested>
          ))}
          <Problem error={approval.error} />
          <Button
            fullWidth
            loading={approval.isPending}
            disabled={accepted.length === 0}
            onClick={() => approval.mutate(accepted, { onSuccess: onHandled })}
          >
            <Check className={styles.icon} aria-hidden="true" />
            {hasSeveral
              ? admin.approveChanges(accepted.length, corrections.length)
              : admin.approveChange}
          </Button>
          <RejectChange change={review} onHandled={onHandled} />
        </div>
      </FoamPanel>
    </SideBySide>
  )
}

export function ChangePage() {
  const admin = useAdminTexts()
  const { changeId } = useParams()
  return (
    <ReviewScreen
      titleOf={() => admin.changeTitle}
      find={({ changeRequests }) => changeRequests.find(({ id }) => id === changeId)}
    >
      {(change) => <Change {...change} />}
    </ReviewScreen>
  )
}
