import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import type { Recipient } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import rowStyles from './FriendRow.module.css'
import styles from './RecipientRow.module.css'

type FriendProps = {
  readonly recipient: Recipient
  readonly isChosen: boolean
  readonly onToggle: () => void
}

function Friend({ recipient, isChosen, onToggle }: FriendProps) {
  const { sending } = useTexts()
  const { username, hasBeer, isSent } = recipient
  const isTicked = isChosen || (isSent && !hasBeer)
  const toggle = () => {
    vibrate('tap')
    onToggle()
  }
  return (
    <li className={rowStyles.place}>
      <button
        type="button"
        className={clsx(rowStyles.friend, styles.choice)}
        disabled={hasBeer || isSent}
        aria-pressed={isChosen}
        onClick={toggle}
      >
        <span className={clsx(rowStyles.badge, styles.badge, hasBeer && styles.dimmed)}>
          <MemberBadge member={recipient} />
          {isTicked && (
            <span className={clsx(rowStyles.corner, styles.tick)}>
              <Cap tone="accent">
                <Check className={styles.check} aria-hidden="true" />
              </Cap>
            </span>
          )}
        </span>
        <span className={rowStyles.name}>{username}</span>{' '}
        {hasBeer && <span className={styles.state}>{sending.hasBeer}</span>}
        {isSent && !hasBeer && <span className={styles.state}>{sending.isSent}</span>}
      </button>
    </li>
  )
}

type RecipientRowProps = {
  readonly recipients: readonly Recipient[]
  readonly chosen: readonly string[]
  readonly onToggle: (username: string) => void
}

export function RecipientRow({ recipients, chosen, onToggle }: RecipientRowProps) {
  const { sending } = useTexts()
  return (
    <ul className={rowStyles.friends} aria-label={sending.recipients}>
      {recipients.map((recipient) => (
        <Friend
          key={recipient.username}
          recipient={recipient}
          isChosen={chosen.includes(recipient.username)}
          onToggle={() => onToggle(recipient.username)}
        />
      ))}
    </ul>
  )
}
