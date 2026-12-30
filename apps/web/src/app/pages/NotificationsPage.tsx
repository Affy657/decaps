import { Settings2 } from 'lucide-react'
import { useId } from 'react'
import { useNavigate } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { byPeriod } from '@/features/notifications/byPeriod'
import { NotificationRow } from '@/features/notifications/NotificationRow'
import {
  useNewSinceOpened,
  useReceivedNotifications,
  useSeeing,
} from '@/features/notifications/useReceivedNotifications'
import type { ReceivedNotification } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useCurrentTime } from '@/shared/useCurrentTime'
import { useGoBack } from '@/shared/useGoBack'
import styles from './NotificationsPage.module.css'

const FRAMES = 6

function NoNotification() {
  const { friends } = useTexts()
  const { notifications } = usePageTexts()
  return (
    <EmptyPanel
      picture={<GhostFrames count={FRAMES} />}
      title={notifications.emptyTitle}
      text={notifications.emptyText}
    >
      <ButtonLink to={PATHS.findFriend}>{friends.find}</ButtonLink>
    </EmptyPanel>
  )
}

type NotificationPeriodProps = {
  readonly title: string
  readonly notifications: readonly ReceivedNotification[]
  readonly now: Date
}

function NotificationPeriod({ title, notifications, now }: NotificationPeriodProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <ul className={styles.rows}>
        {notifications.map((notification) => (
          <NotificationRow key={notification.id} notification={notification} now={now} />
        ))}
      </ul>
    </section>
  )
}

type ReceivedNotificationsProps = {
  readonly received: readonly ReceivedNotification[]
  readonly now: Date
}

function ReceivedNotifications({ received, now }: ReceivedNotificationsProps) {
  const { notifications: texts } = usePageTexts()
  useSeeing(received)
  const shown = useNewSinceOpened(received)
  if (received.length === 0) return <NoNotification />
  return (
    <div className={styles.periods}>
      {byPeriod(shown, now).map(({ period, notifications }) => (
        <NotificationPeriod
          key={period}
          title={texts.periods[period]}
          notifications={notifications}
          now={now}
        />
      ))}
    </div>
  )
}

export function NotificationsPage() {
  const { notifications } = useTexts()
  const { choose } = usePageTexts().notifications
  const navigate = useNavigate()
  const goBack = useGoBack(PATHS.profile)
  const query = useReceivedNotifications()
  const now = new Date(useCurrentTime(query.dataUpdatedAt))
  return (
    <Screen
      title={notifications.title}
      onBack={goBack}
      aside={
        <IconButton
          icon={Settings2}
          ariaLabel={choose}
          variant="highlighted"
          onClick={() => void navigate(PATHS.notificationSettings)}
        />
      }
    >
      <Loaded query={query} loading={<LoadingMembers />}>
        {(received) => <ReceivedNotifications received={received} now={now} />}
      </Loaded>
    </Screen>
  )
}
