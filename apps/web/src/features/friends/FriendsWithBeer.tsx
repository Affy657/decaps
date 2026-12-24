import { useId } from 'react'
import { Link } from 'react-router'
import type { FriendWithBeer } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { Cap } from '@/shared/components/Cap/Cap'
import { initialOf } from '@/shared/domain/member'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FriendsWithBeer.module.css'
import { memberPath } from './memberPath'

function Friend({ friend }: { readonly friend: FriendWithBeer }) {
  const { beer, collection } = useTexts()
  const { username, badgeColor, rating: stars } = friend
  const rating = stars === null ? null : toRating(stars)
  const opinion = rating === null ? beer.ratingValue(null) : collection.rating(rating)
  return (
    <li>
      <Link
        className={styles.friend}
        to={memberPath(username)}
        aria-label={`${username}, ${opinion}`}
      >
        {rating === null ? (
          <Badge color={badgeColor}>{initialOf(username)}</Badge>
        ) : (
          <Cap>{beer.ratingNumber(rating)}</Cap>
        )}
        <span className={styles.name}>{username}</span>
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
      <ul className={styles.friends} aria-labelledby={id}>
        {friends.map((friend) => (
          <Friend key={friend.username} friend={friend} />
        ))}
      </ul>
    </section>
  )
}
