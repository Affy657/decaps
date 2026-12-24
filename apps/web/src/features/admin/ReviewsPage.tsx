import { Check, Merge } from 'lucide-react'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { AdditionToCheck } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AdditionPhoto } from './AdditionPhoto'
import styles from './AdminPages.module.css'
import { AdminRow } from './AdminRow'
import { CountCap } from './CountCap'
import { useReviews } from './useAdmin'
import { useDayName } from './useDayName'

type AdditionsProps = {
  readonly title: string
  readonly additions: readonly AdditionToCheck[]
  readonly readAt: number
}

function Additions({ title, additions, readAt }: AdditionsProps) {
  const { admin } = useTexts()
  const dayName = useDayName(readAt)
  if (additions.length === 0) return null
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      <ul className={styles.list} aria-label={title}>
        {additions.map(({ id, photo, beer, member, addedAt }) => (
          <AdminRow
            key={id}
            picture={<AdditionPhoto photo={photo} />}
            title={beer.name}
            detail={admin.addedBy(dayName(addedAt), member)}
            to={`${PATHS.reviews}/${id}`}
          />
        ))}
      </ul>
    </section>
  )
}

function MergeTwo() {
  const { admin } = useTexts()
  return (
    <div className={styles.actions}>
      <ButtonLink to={PATHS.merge} variant="ghost">
        <Merge className={styles.icon} aria-hidden="true" />
        {admin.mergeTwo}
      </ButtonLink>
    </div>
  )
}

function NothingToCheck() {
  const { admin } = useTexts()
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
      <MergeTwo />
    </EmptyPanel>
  )
}

export function ReviewsPage() {
  const { admin } = useTexts()
  const goBack = useGoBack(PATHS.settings)
  const reviews = useReviews()
  return (
    <Screen
      title={admin.title}
      onBack={goBack}
      aside={<CountCap count={reviews.data?.length ?? 0} />}
    >
      <Loaded query={reviews} loading={<LoadingMembers />}>
        {(additions) =>
          additions.length === 0 ? (
            <NothingToCheck />
          ) : (
            <>
              <Additions
                title={admin.newBeers}
                additions={additions.filter(({ kind }) => kind === 'newBeer')}
                readAt={reviews.dataUpdatedAt}
              />
              <Additions
                title={admin.newCodes}
                additions={additions.filter(({ kind }) => kind === 'newCode')}
                readAt={reviews.dataUpdatedAt}
              />
              <MergeTwo />
            </>
          )
        }
      </Loaded>
    </Screen>
  )
}
