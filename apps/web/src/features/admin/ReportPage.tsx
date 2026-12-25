import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import type { ReportToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { ConfirmedAction } from './ConfirmedAction'
import { ReviewedMember } from './ReviewedMember'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { useApproveReport, useRejectReport } from './useAdmin'
import { useDayName } from './useDayName'

function Report({ review, readAt, onHandled }: ReviewedProps<ReportToCheck>) {
  const { admin } = useTexts()
  const { id, subject, description, reportedAt } = review
  const dayName = useDayName(readAt)
  const removal = useApproveReport(id)
  const rejection = useRejectReport(id)
  return (
    <ReviewedMember
      member={review}
      detail={admin.reported[subject](dayName(reportedAt))}
      words={subject === 'description' ? description : undefined}
    >
      <ConfirmedAction
        texts={{ ...admin.removeContent, text: admin.removalEffects[subject] }}
        change={removal}
        variant="danger"
        onConfirm={() => removal.mutate(undefined, { onSuccess: onHandled })}
      />
      <Problem error={rejection.error} />
      <Button
        variant="secondary"
        fullWidth
        loading={rejection.isPending}
        onClick={() => rejection.mutate(undefined, { onSuccess: onHandled })}
      >
        {admin.ignoreReport}
      </Button>
    </ReviewedMember>
  )
}

export function ReportPage() {
  const { admin } = useTexts()
  const { reportId } = useParams()
  return (
    <ReviewScreen
      titleOf={() => admin.reportTitle}
      find={({ reports }) => reports.find(({ id }) => id === reportId)}
    >
      {(report) => <Report {...report} />}
    </ReviewScreen>
  )
}
