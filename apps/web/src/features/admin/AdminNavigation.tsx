import { clsx } from 'clsx'
import {
  Barcode,
  Beer,
  Bot,
  Camera,
  ChartColumn,
  ClipboardPen,
  Factory,
  FilePlus,
  Flag,
  ListChecks,
  Merge,
  MessageSquareText,
  NotebookPen,
  PencilLine,
  Scale,
  Search,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { NavLink } from 'react-router'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import styles from './AdminNavigation.module.css'
import { queuePath } from './adminPaths'
import {
  GAP_QUEUES,
  gapQueues,
  REVIEW_QUEUES,
  reviewQueues,
  waitsForMembers,
  type GapQueue,
  type ReviewQueue,
} from './queues'
import { useCatalogGaps, useReviews } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const ICONS = {
  reports: Flag,
  newBeers: FilePlus,
  newCodes: Barcode,
  photos: Camera,
  extras: Zap,
  claims: Scale,
  changes: PencilLine,
  feedback: MessageSquareText,
  incompleteBeers: ClipboardPen,
  incompleteBreweries: NotebookPen,
  beersToFind: Search,
} as const satisfies Record<ReviewQueue | GapQueue, LucideIcon>

function useQueueCounts(): ReadonlyMap<ReviewQueue | GapQueue, number> {
  const reviews = useReviews()
  const gaps = useCatalogGaps()
  const queues = [
    ...(reviews.data === undefined ? [] : reviewQueues(reviews.data, reviews.dataUpdatedAt)),
    ...(gaps.data === undefined ? [] : gapQueues(gaps.data, gaps.dataUpdatedAt)),
  ]
  return new Map(queues.map(({ id, count }) => [id, count]))
}

type DestinationProps = {
  readonly to: string
  readonly icon: LucideIcon
  readonly count?: number | undefined
  readonly quiet?: boolean
  readonly end?: boolean
  readonly children: string
}

function Destination(props: DestinationProps) {
  const { to, icon: Icon, count, quiet = false, end = false, children } = props
  const { countOnly } = useAdminTexts()
  return (
    <li>
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) => clsx(styles.destination, isActive && styles.current)}
      >
        <Icon aria-hidden="true" />
        <span className={styles.name}>{children}</span>
        {count !== undefined && (
          <span className={clsx(styles.count, count > 0 && !quiet && styles.waiting)}>
            {countOnly(count)}
          </span>
        )}
      </NavLink>
    </li>
  )
}

function Destinations({
  title,
  children,
}: {
  readonly title: string
  readonly children: ReactNode
}) {
  const titleId = useId()
  return (
    <div>
      <p id={titleId} className={styles.title}>
        {title}
      </p>
      <ul className={styles.list} aria-labelledby={titleId}>
        {children}
      </ul>
    </div>
  )
}

export function AdminNavigation() {
  const admin = useAdminTexts()
  const { secondCheck } = usePageTexts()
  const counts = useQueueCounts()
  return (
    <nav className={styles.navigation} aria-label={admin.navigation}>
      <Destinations title={admin.title}>
        <Destination to={PATHS.reviews} icon={ListChecks} end>
          {admin.everything}
        </Destination>
        {[...REVIEW_QUEUES, ...GAP_QUEUES].map((id) => (
          <Destination
            key={id}
            to={queuePath(id)}
            icon={ICONS[id]}
            count={counts.get(id)}
            quiet={waitsForMembers(id)}
          >
            {admin.queues[id]}
          </Destination>
        ))}
      </Destinations>
      <Destinations title={admin.catalog}>
        <Destination to={PATHS.catalog} icon={Beer}>
          {admin.beers}
        </Destination>
        <Destination to={PATHS.knownBreweries} icon={Factory}>
          {admin.breweries}
        </Destination>
        <Destination to={PATHS.merge} icon={Merge}>
          {admin.mergeTwo}
        </Destination>
        <Destination to={PATHS.assistant} icon={Bot} end>
          {admin.assistant}
        </Destination>
      </Destinations>
      <Destinations title={admin.members}>
        <Destination to={PATHS.usage} icon={ChartColumn}>
          {admin.usage}
        </Destination>
      </Destinations>
      <Destinations title={secondCheck.security}>
        <Destination to={PATHS.secondCheck} icon={ShieldCheck}>
          {admin.secondCheck}
        </Destination>
      </Destinations>
    </nav>
  )
}
