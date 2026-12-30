import { clsx } from 'clsx'
import { WordBubble } from '@/features/beers/WordBubble'
import type { SentBy } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { useFoldedList } from '@/shared/useFoldedList'
import rowStyles from './CardRow.module.css'
import styles from './SentByFriends.module.css'

type SentByFriendsProps = {
  readonly sentBy: readonly SentBy[]
  readonly title: (username: string) => string
  readonly inCard?: boolean
}

const FOLDED_SENDERS = 3

export function SentByFriends({ sentBy, title, inCard = false }: SentByFriendsProps) {
  const { beer, collection, common } = useTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(sentBy, FOLDED_SENDERS)
  if (sentBy.length === 0) return null
  return (
    <div className={clsx(styles.section, inCard && styles.inCard)}>
      <ul ref={listRef} className={styles.senders} data-surface="light">
        {shown.map((sender) => (
          <li key={sender.username} className={inCard ? styles.line : rowStyles.row} tabIndex={-1}>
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
      {hiddenCount > 0 && (
        <Button variant="ghost" onClick={unfold}>
          {common.more(hiddenCount)}
        </Button>
      )}
    </div>
  )
}
