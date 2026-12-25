import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import type { FriendWithBeer } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath } from '@/shared/paths'
import styles from './FriendsWithBeer.module.css'

function Friend({ friend }: { readonly friend: FriendWithBeer }) {
  const { beer, collection } = useTexts()
  const { username, rating: stars } = friend
  const rating = stars === null ? null : toRating(stars)
  const opinion = rating === null ? beer.ratingValue(null) : collection.rating(rating)
  return (
    <li>
      <Link
        className={styles.friend}
        to={memberPath(username)}
        aria-label={`${username}, ${opinion}`}
      >
        {rating === null ? <MemberBadge member={friend} /> : <Cap>{beer.ratingNumber(rating)}</Cap>}
        <span className={styles.name}>{username}</span>
      </Link>
    </li>
  )
}

const FOLDED_FRIENDS = 6

type FriendsWithBeerProps = {
  readonly title: string
  readonly friends: readonly FriendWithBeer[]
}

export function FriendsWithBeer({ title, friends }: FriendsWithBeerProps) {
  const texts = useTexts()
  const id = useId()
  const [unfolded, setUnfolded] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const unfold = () => {
    flushSync(() => setUnfolded(true))
    listRef.current?.querySelectorAll('a').item(FOLDED_FRIENDS).focus()
  }
  if (friends.length === 0) return null
  const shown = unfolded ? friends : friends.slice(0, FOLDED_FRIENDS)
  return (
    <section className={styles.section}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <ul ref={listRef} className={styles.friends} aria-labelledby={id}>
        {shown.map((friend) => (
          <Friend key={friend.username} friend={friend} />
        ))}
      </ul>
      {shown.length < friends.length && (
        <div className={styles.more}>
          <Button variant="ghost" onClick={unfold}>
            {texts.common.more(friends.length - FOLDED_FRIENDS)}
          </Button>
        </div>
      )}
    </section>
  )
}
