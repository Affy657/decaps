import { useState } from 'react'
import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import type { ReportToCheck, StrikeReason } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ConfirmedAction } from './ConfirmedAction'
import { GhostReviewedMember } from './GhostReviewedMember'
import { OptionalStrike } from './OptionalStrike'
import { ReviewedMember } from './ReviewedMember'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { StatusTag } from './StatusTag'
import { useApproveReport, useRejectReport } from './useAdmin'
import { useDayName } from './useDayName'
import { useAdminTexts } from './useAdminTexts'

const REASONS = {
  photo: ['offTopicPhoto', 'offensiveContent'],
  username: ['offensiveContent'],
  description: ['offensiveContent'],
} as const satisfies Record<ReportToCheck['subject'], readonly StrikeReason[]>

type AcceptReportProps = {
  readonly report: ReportToCheck
  readonly onHandled: () => void
}

function AcceptReport({ report, onHandled }: AcceptReportProps) {
  const admin = useAdminTexts()
  const { id, subject, username, isShown } = report
  const approval = useApproveReport(id)
  const [strike, setStrike] = useState<StrikeReason | null>(null)
  return (
    <ConfirmedAction
      texts={
        isShown
          ? { ...admin.removeContent, text: admin.removalEffects[subject] }
          : admin.acceptReport
      }
      change={approval}
      variant="danger"
      onConfirm={() => approval.mutate(strike, { onSuccess: onHandled })}
    >
      <OptionalStrike
        member={username}
        reasons={REASONS[subject]}
        value={strike}
        onChange={setStrike}
      />
    </ConfirmedAction>
  )
}

type AbusiveReportProps = {
  readonly report: string
  readonly onHandled: () => void
}

function AbusiveReport({ report, onHandled }: AbusiveReportProps) {
  const admin = useAdminTexts()
  const rejection = useRejectReport(report)
  return (
    <ConfirmedAction
      texts={admin.abusiveReport}
      change={rejection}
      variant="ghostDanger"
      onConfirm={() => rejection.mutate(true, { onSuccess: onHandled })}
    />
  )
}

function Report({ review, readAt, onHandled }: ReviewedProps<ReportToCheck>) {
  const admin = useAdminTexts()
  const { id, subject, reportedPhoto, content, isShown, reportedAt } = review
  const dayName = useDayName(readAt)
  const rejection = useRejectReport(id)
  return (
    <ReviewedMember
      member={{ ...review, photo: reportedPhoto ?? review.photo }}
      detail={admin.reported[subject](dayName(reportedAt))}
      words={isShown && subject === 'username' ? null : content}
      tag={!isShown && <StatusTag tone="waiting">{admin.noLongerShown}</StatusTag>}
    >
      <AcceptReport report={review} onHandled={onHandled} />
      <Problem error={rejection.error} />
      <Button
        variant="secondary"
        fullWidth
        loading={rejection.isPending}
        onClick={() => rejection.mutate(false, { onSuccess: onHandled })}
      >
        {admin.ignoreReport}
      </Button>
      <AbusiveReport report={id} onHandled={onHandled} />
    </ReviewedMember>
  )
}

export function ReportPage() {
  const admin = useAdminTexts()
  const { reportId } = useParams()
  return (
    <ReviewScreen
      loading={<GhostReviewedMember />}
      titleOf={() => admin.reportTitle}
      find={({ reports }) => reports.find(({ id }) => id === reportId)}
    >
      {(report) => <Report {...report} />}
    </ReviewScreen>
  )
}
