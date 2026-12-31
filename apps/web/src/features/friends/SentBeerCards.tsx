import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { withShownName } from '@/features/beers/shownName'
import { WordBubble } from '@/features/beers/WordBubble'
import type { ReceivedBeer, SentBeers, TastedBeer } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import surfaceStyles from '@/styles/surface.module.css'
import { arrivalRank } from './arrivalRank'
import { EventBeer } from './EventBeer'
import { EventHeader } from './EventHeader'
import styles from './SentBeerCards.module.css'

const FOLDED_CARDS = 3

type SentBeerCardProps = {
  readonly member: Pick<TastedBeer, 'username' | 'badgeColor' | 'tier' | 'photo'>
  readonly happened: string
  readonly beer: ReceivedBeer['beer']
  readonly rank: number
  readonly note?: ReactNode
  readonly children?: ReactNode
}

function SentBeerCard({ member, happened, beer: sent, rank, note, children }: SentBeerCardProps) {
  const beer = withShownName(sent, useTexts())
  return (
    <li className={styles.place} style={{ '--arrival-rank': arrivalRank(rank) }}>
      <Link
        className={clsx(surfaceStyles.raised, styles.card)}
        to={beerPath(beer.id)}
        data-surface="light"
      >
        <EventHeader member={member}>
          <strong className={styles.username}>{member.username}</strong> {happened}
        </EventHeader>{' '}
        <EventBeer beer={beer} format={beer.format} note={note}>
          {children}
        </EventBeer>
      </Link>
    </li>
  )
}

type ScoreProps = {
  readonly name: string
  readonly rating: number | null
  readonly isMine?: boolean
}

function Score({ name, rating, isMine = false }: ScoreProps) {
  const { beer, collection } = useTexts()
  if (rating === null) return null
  return (
    <span className={styles.score} role="img" aria-label={`${name}, ${collection.rating(rating)}`}>
      <Cap tone={isMine ? 'open' : 'accent'}>{beer.ratingNumber(rating)}</Cap>
    </span>
  )
}

export function SentBeerCards({ sentBeers }: { readonly sentBeers: SentBeers }) {
  const { common, friends, sending } = useTexts()
  const { received, tasted } = sentBeers
  const cards = [
    ...received.map(({ sentBy, beer }) => ({
      key: `received ${beer.id} ${sentBy.username}`,
      member: sentBy,
      happened: sending.sendsYou,
      beer,
      note: <WordBubble word={sentBy.word} />,
    })),
    ...tasted.map((friend) => ({
      key: `tasted ${friend.beer.id} ${friend.username}`,
      member: friend,
      happened: sending.hasTasted,
      beer: friend.beer,
      children: (
        <span className={styles.scores}>
          <Score name={friend.username} rating={friend.rating} />
          <Score name={friends.you} rating={friend.ownRating} isMine />
        </span>
      ),
    })),
  ]
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(cards, FOLDED_CARDS)
  if (cards.length === 0) return null
  return (
    <div className={styles.section}>
      <ul ref={listRef} className={styles.cards}>
        {shown.map(({ key, ...card }, position) => (
          <SentBeerCard key={key} {...card} rank={position % FOLDED_CARDS} />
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
