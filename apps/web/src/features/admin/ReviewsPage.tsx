import { clsx } from 'clsx'
import { Beer, Bot, ChartColumn, Check, Factory, Merge, ShieldCheck } from 'lucide-react'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { SuspendedMember } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberAdditionsPath, PATHS } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { AdminRow } from './AdminRow'
import { gapQueues, reviewQueues } from './queues'
import { QueueSection } from './QueueSection'
import { countReviews, useCatalogGaps, useReviews } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const FOLDED_ACCOUNTS = 5

function CatalogActions() {
  const admin = useAdminTexts()
  return (
    <div className={clsx(styles.actions, styles.boardActions)}>
      <ButtonLink to={PATHS.catalog} variant="ghost">
        <Beer className={styles.icon} aria-hidden="true" />
        {admin.beers}
      </ButtonLink>
      <ButtonLink to={PATHS.knownBreweries} variant="ghost">
        <Factory className={styles.icon} aria-hidden="true" />
        {admin.breweries}
      </ButtonLink>
      <ButtonLink to={PATHS.merge} variant="ghost">
        <Merge className={styles.icon} aria-hidden="true" />
        {admin.mergeTwo}
      </ButtonLink>
      <ButtonLink to={PATHS.assistant} variant="ghost">
        <Bot className={styles.icon} aria-hidden="true" />
        {admin.assistant}
      </ButtonLink>
      <ButtonLink to={PATHS.usage} variant="ghost">
        <ChartColumn className={styles.icon} aria-hidden="true" />
        {admin.usage}
      </ButtonLink>
      <ButtonLink to={PATHS.secondCheck} variant="ghost">
        <ShieldCheck className={styles.icon} aria-hidden="true" />
        {admin.secondCheck}
      </ButtonLink>
    </div>
  )
}

function NothingToDo() {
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
  const { common } = useTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(members, FOLDED_ACCOUNTS)
  if (members.length === 0) return null
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{admin.suspendedAccounts}</h2>
      <ul ref={listRef} className={styles.list} aria-label={admin.suspendedAccounts}>
        {shown.map((member) => (
          <AdminRow
            key={member.username}
            picture={<MemberBadge member={member} />}
            title={member.username}
            detail={admin.deletedOn(new Date(member.deletionAt))}
            to={memberAdditionsPath(member.username)}
          />
        ))}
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

export function ReviewsPage() {
  const admin = useAdminTexts()
  const goBack = useGoBack(PATHS.settings)
  const reviews = useReviews()
  const gaps = useCatalogGaps()
  const isUpToDate =
    reviews.data !== undefined &&
    countReviews(reviews.data) === 0 &&
    reviews.data.suspendedMembers.length === 0 &&
    gaps.data !== undefined &&
    gaps.data.beerCount + gaps.data.breweryCount === 0
  return (
    <Screen title={admin.title} onBack={goBack}>
      {isUpToDate ? (
        <NothingToDo />
      ) : (
        <Loaded query={reviews} loading={<LoadingMembers />}>
          {(waiting) => (
            <>
              <div className={styles.board}>
                {reviewQueues(waiting, reviews.dataUpdatedAt).map((queue) => (
                  <QueueSection key={queue.id} queue={queue} />
                ))}
                <Loaded query={gaps} loading={<LoadingMembers />}>
                  {(found) =>
                    gapQueues(found, gaps.dataUpdatedAt).map((queue) => (
                      <QueueSection key={queue.id} queue={queue} />
                    ))
                  }
                </Loaded>
                <SuspendedAccounts members={waiting.suspendedMembers} />
              </div>
              <CatalogActions />
            </>
          )}
        </Loaded>
      )}
    </Screen>
  )
}
