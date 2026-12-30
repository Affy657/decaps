import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { CatalogFrame } from '@/features/beers/CatalogFrame'
import { withShownName } from '@/features/beers/shownName'
import type { ReceivedNotification } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { NewMark } from './NewMark'
import { notifiedPath } from './notifiedPath'
import styles from './NotificationRow.module.css'

type NotificationRowProps = {
  readonly notification: ReceivedNotification
  readonly now: Date
}

export function NotificationRow({ notification, now }: NotificationRowProps) {
  const { notifications } = usePageTexts()
  const texts = useTexts()
  const { kind, sender, receivedAt, isNew } = notification
  const beer = notification.beer && withShownName(notification.beer, texts)
  return (
    <li className={styles.place}>
      <Link className={styles.row} to={notifiedPath(notification)}>
        <span className={styles.badge}>
          {sender === null ? (
            <Cap>
              <Check className={styles.check} aria-hidden="true" />
            </Cap>
          ) : (
            <MemberBadge member={sender} />
          )}
        </span>
        <span className={styles.words}>
          <span className={styles.event}>
            {sender !== null && <strong className={styles.name}>{sender.username} </strong>}
            {notifications.happened[kind]}
            {beer !== null && <strong className={styles.name}> {beer.name}</strong>}
          </span>{' '}
          <span className={styles.when}>{notifications.when(new Date(receivedAt), now)}</span>
        </span>
        {beer !== null && (
          <span className={styles.photo} aria-hidden="true">
            <CatalogFrame beer={beer} format={beer.format} />
          </span>
        )}
        {isNew && <NewMark label={notifications.isNew} />}
      </Link>
    </li>
  )
}
