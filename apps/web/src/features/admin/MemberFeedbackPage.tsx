import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import type { FeedbackToCheck } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { GhostReviewedMember } from './GhostReviewedMember'
import { ReviewedMember } from './ReviewedMember'
import { ReviewScreen, type ReviewedProps } from './ReviewScreen'
import { useHandleFeedback } from './useAdmin'
import { useDayName } from './useDayName'
import { useAdminTexts } from './useAdminTexts'

function MemberFeedback({ review, readAt, onHandled }: ReviewedProps<FeedbackToCheck>) {
  const admin = useAdminTexts()
  const { id, kind, text, sentAt } = review
  const dayName = useDayName(readAt)
  const handling = useHandleFeedback(id)
  return (
    <ReviewedMember member={review} detail={admin.received[kind](dayName(sentAt))} words={text}>
      <Problem error={handling.error} />
      <Button
        fullWidth
        loading={handling.isPending}
        onClick={() => handling.mutate(undefined, { onSuccess: onHandled })}
      >
        {admin.handleFeedback}
      </Button>
    </ReviewedMember>
  )
}

export function MemberFeedbackPage() {
  const admin = useAdminTexts()
  const { feedbackId } = useParams()
  return (
    <ReviewScreen
      loading={<GhostReviewedMember />}
      titleOf={() => admin.feedbackTitle}
      find={({ feedback }) => feedback.find(({ id }) => id === feedbackId)}
    >
      {(feedback) => <MemberFeedback {...feedback} />}
    </ReviewScreen>
  )
}
