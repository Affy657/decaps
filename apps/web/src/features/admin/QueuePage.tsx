import { clsx } from 'clsx'
import { useParams } from 'react-router'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { GhostEntries } from './GhostEntries'
import {
  GAP_QUEUES,
  gapQueues,
  REVIEW_QUEUES,
  reviewQueues,
  type GapQueue,
  type Queue,
  type ReviewQueue,
} from './queues'
import { NothingLeft } from './ReviewScreen'
import { useCatalogGaps, useReviews } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const ROUND_PICTURES = new Set<Queue['id']>(['reports', 'feedback', 'incompleteBreweries'])

const pictureOf = (id: Queue['id']) => (ROUND_PICTURES.has(id) ? 'cap' : 'beer')

function WholeQueue({ queue }: { readonly queue: Queue | undefined }) {
  const admin = useAdminTexts()
  if (queue === undefined || queue.count === 0) return <NothingLeft title={admin.nothingTitle} />
  const { id, count, rows } = queue
  return (
    <div className={styles.section}>
      {rows.length < count && <p className={styles.text}>{admin.firstOnes(rows.length, count)}</p>}
      <ul className={clsx(styles.list, styles.wideList)} aria-label={admin.queues[id]}>
        {rows}
      </ul>
    </div>
  )
}

function WaitingReviews({ id }: { readonly id: ReviewQueue }) {
  const query = useReviews()
  return (
    <Loaded query={query} loading={<GhostEntries picture={pictureOf(id)} />}>
      {(reviews) => (
        <WholeQueue
          queue={reviewQueues(reviews, query.dataUpdatedAt).find((queue) => queue.id === id)}
        />
      )}
    </Loaded>
  )
}

function WaitingGaps({ id }: { readonly id: GapQueue }) {
  const query = useCatalogGaps()
  return (
    <Loaded query={query} loading={<GhostEntries picture={pictureOf(id)} />}>
      {(gaps) => (
        <WholeQueue queue={gapQueues(gaps, query.dataUpdatedAt).find((queue) => queue.id === id)} />
      )}
    </Loaded>
  )
}

export function QueuePage() {
  const admin = useAdminTexts()
  const goBack = useGoBack(PATHS.reviews)
  const { queue } = useParams()
  const review = REVIEW_QUEUES.find((id) => id === queue)
  const gap = GAP_QUEUES.find((id) => id === queue)
  const known = review ?? gap
  return (
    <Screen title={known === undefined ? admin.title : admin.queues[known]} onBack={goBack}>
      {review !== undefined && <WaitingReviews id={review} />}
      {gap !== undefined && <WaitingGaps id={gap} />}
      {known === undefined && <NothingLeft title={admin.nothingTitle} />}
    </Screen>
  )
}
