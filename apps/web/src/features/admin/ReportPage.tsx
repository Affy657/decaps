import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import type { ReportToCheck } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdminPages.module.css'
import { ConfirmedAction } from './ConfirmedAction'
import reportStyles from './ReportPage.module.css'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { useApproveReport, useRejectReport } from './useAdmin'
import { useDayName } from './useDayName'

function Report({ review, readAt, onHandled }: ReviewedProps<ReportToCheck>) {
  const { admin } = useTexts()
  const { id, subject, username, description, reportedAt } = review
  const dayName = useDayName(readAt)
  const removal = useApproveReport(id)
  const rejection = useRejectReport(id)
  return (
    <>
      <div className={reportStyles.badge}>
        <MemberBadge member={review} />
      </div>
      <FoamPanel>
        <div className={styles.details}>
          <div>
            <h2 className={reportStyles.name}>{username}</h2>
            <p className={styles.text}>{admin.reported[subject](dayName(reportedAt))}</p>
          </div>
          {subject === 'description' && (
            <Card>
              <p className={reportStyles.description}>{description}</p>
            </Card>
          )}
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
        </div>
      </FoamPanel>
    </>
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
