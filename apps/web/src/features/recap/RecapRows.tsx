import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { CatalogFrame } from '@/features/beers/CatalogFrame'
import { withShownName } from '@/features/beers/shownName'
import type { Recap, ReceivedNotification } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import textStyles from '@/styles/text.module.css'
import styles from './RecapRows.module.css'
import { rowsOf } from './recapRows'

type RowProps = {
  readonly notification: ReceivedNotification
  readonly texts: PageTexts
}

function GainRow({ notification, texts }: RowProps) {
  const shared = useTexts()
  const { kind, earnedExperience } = notification
  const beer = notification.beer && withShownName(notification.beer, shared)
  return (
    <>
      <span className={styles.photo} aria-hidden="true">
        {beer !== null && <CatalogFrame beer={beer} format={beer.format} />}
      </span>
      <span className={styles.words}>
        {beer !== null && <strong className={textStyles.clamped}>{beer.name}</strong>}
        <span>{texts.notifications.kinds[kind]}</span>
      </span>
      {earnedExperience > 0 && (
        <span className={styles.experience}>{shared.newBeer.earned(earnedExperience)}</span>
      )}
    </>
  )
}

function FriendRow({ notification, texts }: RowProps) {
  const shared = useTexts()
  const { kind, sender } = notification
  const beer = notification.beer && withShownName(notification.beer, shared)
  return (
    <>
      <span className={styles.badge}>{sender !== null && <MemberBadge member={sender} />}</span>
      <span className={clsx(styles.words, styles.event)}>
        <span className={textStyles.clamped}>
          <strong>{sender?.username}</strong> {texts.notifications.happened[kind]}
          {beer !== null && <strong> {beer.name}</strong>}
        </span>
      </span>
    </>
  )
}

function Row({ place, children }: { readonly place: number; readonly children: ReactNode }) {
  return (
    <li className={styles.row} style={{ '--place': place }}>
      {children}
    </li>
  )
}

export function RecapRows({ recap, texts }: { readonly recap: Recap; readonly texts: PageTexts }) {
  const { newBeer } = useTexts()
  const { gains, otherGains, otherExperience, friends, otherFriends } = rowsOf(recap)
  return (
    <ul className={styles.rows}>
      {gains.map((gain, place) => (
        <Row key={gain.id} place={place}>
          <GainRow notification={gain} texts={texts} />
        </Row>
      ))}
      {otherGains > 0 && (
        <Row place={gains.length}>
          <strong className={styles.words}>{texts.recap.others(otherGains)}</strong>
          <span className={styles.experience}>{newBeer.earned(otherExperience)}</span>
        </Row>
      )}
      {friends.map((friend, place) => (
        <Row key={friend.id} place={gains.length + 1 + place}>
          <FriendRow notification={friend} texts={texts} />
        </Row>
      ))}
      {otherFriends > 0 && (
        <Row place={gains.length + 1 + friends.length}>
          <strong className={styles.words}>{texts.recap.others(otherFriends)}</strong>
        </Row>
      )}
    </ul>
  )
}
