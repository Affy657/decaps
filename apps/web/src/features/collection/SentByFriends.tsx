import { WordBubble } from '@/features/beers/WordBubble'
import type { SentBy } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import rowStyles from './CardRow.module.css'
import styles from './SentByFriends.module.css'

type SentByFriendsProps = {
  readonly sentBy: readonly SentBy[]
  readonly title: (username: string) => string
}

export function SentByFriends({ sentBy, title }: SentByFriendsProps) {
  const { beer, collection } = useTexts()
  if (sentBy.length === 0) return null
  return (
    <ul className={styles.senders} data-surface="light">
      {sentBy.map((sender) => (
        <li key={sender.username} className={rowStyles.row}>
          <MemberBadge member={sender} />
          <div className={styles.words}>
            <strong className={styles.title}>{title(sender.username)}</strong>
            <WordBubble word={sender.word} />
          </div>
          {sender.rating !== null && (
            <span
              className={styles.rating}
              role="img"
              aria-label={collection.rating(sender.rating)}
            >
              <Cap>{beer.ratingNumber(sender.rating)}</Cap>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
