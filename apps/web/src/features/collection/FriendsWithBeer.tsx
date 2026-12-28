import { clsx } from 'clsx'
import { useId } from 'react'
import { Link } from 'react-router'
import type { FriendWithBeer } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath } from '@/shared/paths'
import rowStyles from './FriendRow.module.css'
import styles from './FriendsWithBeer.module.css'

function Friend({ friend }: { readonly friend: FriendWithBeer }) {
  const { beer, collection } = useTexts()
  const { username, rating: stars } = friend
  const rating = stars === null ? null : toRating(stars)
  const opinion = rating === null ? beer.ratingValue(null) : collection.rating(rating)
  return (
    <li className={rowStyles.place}>
      <Link
        className={rowStyles.friend}
        to={memberPath(username)}
        aria-label={`${username}, ${opinion}`}
      >
        <span className={rowStyles.badge}>
          <MemberBadge member={friend} />
          {rating !== null && (
            <span className={clsx(rowStyles.corner, styles.rating)}>
              <Cap>{beer.ratingNumber(rating)}</Cap>
            </span>
          )}
        </span>
        <span className={rowStyles.name}>{username}</span>
      </Link>
    </li>
  )
}

type FriendsWithBeerProps = {
  readonly title: string
  readonly friends: readonly FriendWithBeer[]
}

export function FriendsWithBeer({ title, friends }: FriendsWithBeerProps) {
  const id = useId()
  if (friends.length === 0) return null
  return (
    <section className={styles.section}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <ul className={rowStyles.friends} aria-labelledby={id}>
        {friends.map((friend) => (
          <Friend key={friend.username} friend={friend} />
        ))}
      </ul>
    </section>
  )
}
