import { Check, Factory, Merge, Pencil } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type {
  AdditionToCheck,
  ChangeToCheck,
  ClaimToCheck,
  FeedbackToCheck,
  ReportToCheck,
  Reviews,
  SuspendedMember,
} from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberAdditionsPath, PATHS } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import { useGoBack } from '@/shared/useGoBack'
import { AdditionPhoto } from './AdditionPhoto'
import styles from './AdminPages.module.css'
import { AdminRow } from './AdminRow'
import { CountCap } from './CountCap'
import { EntryFrame } from './EntryFrame'
import { StatusTag } from './StatusTag'
import { countReviews, useReviews } from './useAdmin'
import { useDayName } from './useDayName'
import { useAdminTexts } from './useAdminTexts'

type ReviewSectionProps<Review> = {
  readonly title: string
  readonly reviews: readonly Review[]
  readonly children: (review: Review) => ReactNode
}

const FOLDED_REVIEWS = 10

function ReviewSection<Review>({ title, reviews, children }: ReviewSectionProps<Review>) {
  const { common } = useTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(reviews, FOLDED_REVIEWS)
  if (reviews.length === 0) return null
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      <ul ref={listRef} className={styles.list} aria-label={title}>
        {shown.map(children)}
      </ul>
      {hiddenCount > 0 && (
        <div className={styles.more}>
          <Button variant="ghost" onClick={unfold}>
            {common.more(hiddenCount)}
          </Button>
        </div>
      )}
    </section>
  )
}

function CatalogActions() {
  const admin = useAdminTexts()
  return (
    <div className={styles.actions}>
      <ButtonLink to={PATHS.catalog} variant="ghost">
        <Pencil className={styles.icon} aria-hidden="true" />
        {admin.correctOne}
      </ButtonLink>
      <ButtonLink to={PATHS.knownBreweries} variant="ghost">
        <Factory className={styles.icon} aria-hidden="true" />
        {admin.breweries}
      </ButtonLink>
      <ButtonLink to={PATHS.merge} variant="ghost">
        <Merge className={styles.icon} aria-hidden="true" />
        {admin.mergeTwo}
      </ButtonLink>
    </div>
  )
}

function NothingToCheck() {
  const admin = useAdminTexts()
  return (
    <EmptyPanel
      picture={
        <Cap>
          <Check className={styles.largeIcon} aria-hidden="true" />
        </Cap>
      }
      title={admin.nothingTitle}
      text={admin.nothingText}
    >
      <CatalogActions />
    </EmptyPanel>
  )
}

function SuspendedAccounts({ members }: { readonly members: readonly SuspendedMember[] }) {
  const admin = useAdminTexts()
  return (
    <ReviewSection title={admin.suspendedAccounts} reviews={members}>
      {(member) => (
        <AdminRow
          key={member.username}
          picture={<MemberBadge member={member} />}
          title={member.username}
          detail={admin.deletedOn(new Date(member.deletionAt))}
          to={memberAdditionsPath(member.username)}
        />
      )}
    </ReviewSection>
  )
}

type WaitingProps = {
  readonly reviews: Reviews
  readonly readAt: number
}

function Waiting({ reviews, readAt }: WaitingProps) {
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  const { additions, claims, changeRequests, reports, feedback } = reviews

  const report = (reported: ReportToCheck) => (
    <AdminRow
      key={reported.id}
      picture={<MemberBadge member={reported} />}
      title={reported.username}
      detail={admin.reported[reported.subject](dayName(reported.reportedAt))}
      to={`${PATHS.reports}/${reported.id}`}
    />
  )
  const addition = ({ id, photo, beer, member, addedAt }: AdditionToCheck) => (
    <AdminRow
      key={id}
      picture={<AdditionPhoto photo={photo} />}
      title={beer.name}
      detail={admin.addedBy(dayName(addedAt), member)}
      to={`${PATHS.reviews}/${id}`}
    />
  )
  const claim = ({ id, disputed, member, claimedAt }: ClaimToCheck) => (
    <AdminRow
      key={id}
      picture={<EntryFrame beer={disputed} />}
      title={disputed.name}
      detail={admin.addedBy(dayName(claimedAt), member)}
      to={`${PATHS.claims}/${id}`}
    />
  )
  const change = ({ id, beer, corrections, member, requestedAt }: ChangeToCheck) => {
    const day = dayName(requestedAt)
    const onlyField = corrections.length === 1 ? corrections[0]?.field : undefined
    return (
      <AdminRow
        key={id}
        picture={<EntryFrame beer={beer} />}
        title={beer.name}
        detail={admin.addedBy(
          onlyField === undefined ? admin.severalChanges(day, corrections.length) : day,
          member,
        )}
        to={`${PATHS.changes}/${id}`}
      >
        {onlyField !== undefined && <StatusTag tone="waiting">{admin.fields[onlyField]}</StatusTag>}
      </AdminRow>
    )
  }
  const received = (sent: FeedbackToCheck) => (
    <AdminRow
      key={sent.id}
      picture={<MemberBadge member={sent} />}
      title={sent.text}
      detail={admin.addedBy(admin.received[sent.kind](dayName(sent.sentAt)), sent.username)}
      to={`${PATHS.receivedFeedback}/${sent.id}`}
    />
  )

  return (
    <>
      <ReviewSection title={admin.reportedProfiles} reviews={reports}>
        {report}
      </ReviewSection>
      <ReviewSection
        title={admin.newBeers}
        reviews={additions.filter(({ kind }) => kind === 'newBeer')}
      >
        {addition}
      </ReviewSection>
      <ReviewSection
        title={admin.newCodes}
        reviews={additions.filter(({ kind }) => kind === 'newCode')}
      >
        {addition}
      </ReviewSection>
      <ReviewSection title={admin.disputedCodes} reviews={claims}>
        {claim}
      </ReviewSection>
      <ReviewSection title={admin.suggestedChanges} reviews={changeRequests}>
        {change}
      </ReviewSection>
      <ReviewSection title={admin.memberFeedback} reviews={feedback}>
        {received}
      </ReviewSection>
      <SuspendedAccounts members={reviews.suspendedMembers} />
      <CatalogActions />
    </>
  )
}

export function ReviewsPage() {
  const admin = useAdminTexts()
  const goBack = useGoBack(PATHS.settings)
  const query = useReviews()
  const count = query.data === undefined ? 0 : countReviews(query.data)
  return (
    <Screen title={admin.title} onBack={goBack} aside={<CountCap count={count} />}>
      <Loaded query={query} loading={<LoadingMembers />}>
        {(reviews) =>
          count === 0 && reviews.suspendedMembers.length === 0 ? (
            <NothingToCheck />
          ) : (
            <Waiting reviews={reviews} readAt={query.dataUpdatedAt} />
          )
        }
      </Loaded>
    </Screen>
  )
}
