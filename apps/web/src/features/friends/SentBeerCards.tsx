import { useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { WordBubble } from '@/features/beers/WordBubble'
import type { ReceivedBeer, SentBeers, TastedBeer } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { arrivalRank } from './arrivalRank'
import styles from './SentBeerCards.module.css'

const FOLDED_CARDS = 3

type SentBeerCardProps = {
  readonly member: Pick<TastedBeer, 'username' | 'badgeColor' | 'tier' | 'photo'>
  readonly happened: string
  readonly beer: ReceivedBeer['beer']
  readonly rank: number
  readonly children: ReactNode
}

function SentBeerCard({ member, happened, beer, rank, children }: SentBeerCardProps) {
  return (
    <li className={styles.place} style={{ '--arrival-rank': arrivalRank(rank) }}>
      <Link className={styles.card} to={beerPath(beer.id)} data-surface="light">
        <span className={styles.photo}>
          <BeerFrame beer={beer} format={beer.format} />
        </span>
        <span className={styles.words}>
          <span className={styles.member}>
            <MemberBadge member={member} />
            <span className={styles.event}>
              <strong className={styles.username}>{member.username}</strong> {happened}
            </span>
          </span>{' '}
          <span className={styles.beer}>{beer.name}</span> {children}
        </span>
      </Link>
    </li>
  )
}

type ScoreProps = {
  readonly name: string
  readonly rating: number | null
}

function Score({ name, rating }: ScoreProps) {
  const { beer, collection } = useTexts()
  if (rating === null) return null
  return (
    <span className={styles.score} role="img" aria-label={`${name}, ${collection.rating(rating)}`}>
      <Cap>{beer.ratingNumber(rating)}</Cap>
      <span className={styles.name}>{name}</span>
    </span>
  )
}

export function SentBeerCards({ sentBeers }: { readonly sentBeers: SentBeers }) {
  const { common, friends, sending } = useTexts()
  const [isUnfolded, setIsUnfolded] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const { received, tasted } = sentBeers
  const count = received.length + tasted.length
  if (count === 0) return null
  const cards = [
    ...received.map(({ sentBy, beer }) => ({
      key: `received ${beer.id} ${sentBy.username}`,
      member: sentBy,
      happened: sending.sendsYou,
      beer,
      children: <WordBubble word={sentBy.word} />,
    })),
    ...tasted.map((friend) => ({
      key: `tasted ${friend.beer.id} ${friend.username}`,
      member: friend,
      happened: sending.hasTasted,
      beer: friend.beer,
      children: (
        <span className={styles.scores}>
          <Score name={friend.username} rating={friend.rating} />
          <Score name={friends.you} rating={friend.ownRating} />
        </span>
      ),
    })),
  ]
  const unfold = () => {
    flushSync(() => setIsUnfolded(true))
    listRef.current?.querySelectorAll('a').item(FOLDED_CARDS).focus()
  }
  const isFolded = !isUnfolded && count > FOLDED_CARDS
  const shown = isFolded ? cards.slice(0, FOLDED_CARDS) : cards
  return (
    <div className={styles.section}>
      <ul ref={listRef} className={styles.cards}>
        {shown.map(({ key, children, ...card }, position) => (
          <SentBeerCard key={key} {...card} rank={position % FOLDED_CARDS}>
            {children}
          </SentBeerCard>
        ))}
      </ul>
      {isFolded && (
        <Button variant="ghost" onClick={unfold}>
          {common.more(count - FOLDED_CARDS)}
        </Button>
      )}
    </div>
  )
}
