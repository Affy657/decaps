import { Check } from 'lucide-react'
import { useId } from 'react'
import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import type { ChangeToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdminPages.module.css'
import valueStyles from './ChangePage.module.css'
import { ConfirmedAction } from './ConfirmedAction'
import { EntryFrame } from './EntryFrame'
import { ReviewFacts, Source } from './ReviewFacts'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { useApproveChange, useRejectChange } from './useAdmin'
import { useFieldValue } from './useFieldValue'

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

function Change({ review, readAt, onHandled }: ReviewedProps<ChangeToCheck>) {
  const { admin } = useTexts()
  const { id, beer, field, value, member, requestedAt } = review
  const valueOf = useFieldValue(field)
  const approval = useApproveChange(id)
  const rejection = useRejectChange(id)
  return (
    <>
      <ReviewFacts picture={<EntryFrame color={beer.color} />} name={beer.name}>
        <Source member={member} sentAt={requestedAt} readAt={readAt} />
      </ReviewFacts>
      <FoamPanel>
        <div className={styles.details}>
          <h2 className={styles.heading}>{admin.fields[field]}</h2>
          <Card>
            <dl className={valueStyles.values}>
              <Value label={admin.currentValue} value={valueOf(beer[field])} />
              <Value label={admin.proposedValue} value={valueOf(value)} />
            </dl>
          </Card>
          <Problem error={approval.error} />
          <Button
            fullWidth
            loading={approval.isPending}
            onClick={() => approval.mutate(undefined, { onSuccess: onHandled })}
          >
            <Check className={styles.icon} aria-hidden="true" />
            {admin.approveChange}
          </Button>
          <ConfirmedAction
            texts={admin.rejectChange}
            change={rejection}
            variant="ghostDanger"
            onConfirm={() => rejection.mutate(undefined, { onSuccess: onHandled })}
          />
        </div>
      </FoamPanel>
    </>
  )
}

export function ChangePage() {
  const { admin } = useTexts()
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
