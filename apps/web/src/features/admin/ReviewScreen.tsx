import { Check } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { Reviews } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { GhostReview } from './GhostReview'
import { useReviews } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const SENT_REVIEW = <GhostReview isSent />

type NothingLeftProps = {
  readonly title: string
  readonly text?: string
}

export function NothingLeft(message: NothingLeftProps) {
  const admin = useAdminTexts()
  return (
    <EmptyPanel
      {...message}
      picture={
        <Cap>
          <Check className={styles.largeIcon} aria-hidden="true" />
        </Cap>
      }
    >
      <ButtonLink to={PATHS.reviews}>{admin.seeReviews}</ButtonLink>
    </EmptyPanel>
  )
}

export function AlreadyHandled() {
  const admin = useAdminTexts()
  return <NothingLeft title={admin.handledTitle} text={admin.handledText} />
}

export type ReviewedProps<Review> = {
  readonly review: Review
  readonly readAt: number
  readonly onHandled: () => void
}

type ReviewScreenProps<Review> = {
  readonly titleOf: (review: Review | undefined) => string
  readonly find: (reviews: Reviews) => Review | undefined
  readonly loading?: ReactElement
  readonly children: (facts: ReviewedProps<Review>) => ReactNode
}

export function ReviewScreen<Review>({
  titleOf,
  find,
  loading = SENT_REVIEW,
  children,
}: ReviewScreenProps<Review>) {
  const goBack = useGoBack(PATHS.reviews)
  const reviews = useReviews()
  const review = reviews.data && find(reviews.data)
  return (
    <Screen title={titleOf(review)} onBack={goBack}>
      <Loaded query={reviews} loading={loading}>
        {() =>
          review === undefined ? (
            <AlreadyHandled />
          ) : (
            children({ review, readAt: reviews.dataUpdatedAt, onHandled: goBack })
          )
        }
      </Loaded>
    </Screen>
  )
}
