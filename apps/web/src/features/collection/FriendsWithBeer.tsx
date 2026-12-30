import { clsx } from 'clsx'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import type { FriendWithBeer } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Sheet } from '@/shared/components/Sheet/Sheet'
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

const FRIENDS_IN_ROW = 8

type FriendsProps = { readonly friends: readonly FriendWithBeer[] }

export function FriendsRow({ titleId, friends }: FriendsProps & { readonly titleId: string }) {
  return (
    <ul className={rowStyles.friends} aria-labelledby={titleId}>
      {friends.slice(0, FRIENDS_IN_ROW).map((friend) => (
        <Friend key={friend.username} friend={friend} />
      ))}
    </ul>
  )
}

type TitledFriendsProps = FriendsProps & { readonly title: string }

function SeeAllFriends({ title, friends }: TitledFriendsProps) {
  const texts = useTexts()
  const [isOpen, setIsOpen] = useState(false)
  if (friends.length <= FRIENDS_IN_ROW) return null
  return (
    <>
      <Button
        variant="ghost"
        aria-label={texts.friends.seeAllOf(title)}
        onClick={() => setIsOpen(true)}
      >
        {texts.friends.seeAll}
      </Button>
      <Sheet
        open={isOpen}
        title={title}
        closeLabel={texts.common.close}
        onClose={() => setIsOpen(false)}
      >
        <ul className={styles.everyone}>
          {friends.map((friend) => (
            <Friend key={friend.username} friend={friend} />
          ))}
        </ul>
      </Sheet>
    </>
  )
}

export function FriendsHeading({
  id,
  title,
  friends,
}: TitledFriendsProps & { readonly id: string }) {
  return (
    <div className={styles.heading}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <SeeAllFriends title={title} friends={friends} />
    </div>
  )
}

export function FriendsWithBeer({ title, friends }: TitledFriendsProps) {
  const id = useId()
  if (friends.length === 0) return null
  return (
    <section className={styles.section}>
      <FriendsHeading id={id} title={title} friends={friends} />
      <FriendsRow titleId={id} friends={friends} />
    </section>
  )
}
