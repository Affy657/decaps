import { clsx } from 'clsx'
import { useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { arrivalRank } from './arrivalRank'
import styles from './OtherPlaces.module.css'
import { RankedName } from './RankedName'
import {
  firstHiddenPlace,
  foldRanking,
  isLongRanking,
  wholeRanking,
  type RankedPile,
} from './ranking'
import { useRankedLink } from './useRankedLink'

const LENGTH_KEY = 'leaderboard'
const WHOLE = 'whole'
const FROM_LEFT_TO_RIGHT = [...BEER_COLORS, null]

type BarOfColorsProps = {
  readonly pile: RankedPile
  readonly longest: number
}

function BarOfColors({ pile: { colors, beerCount }, longest }: BarOfColorsProps) {
  if (beerCount === 0) return null
  const parts = FROM_LEFT_TO_RIGHT.flatMap((color) =>
    colors.filter((counted) => counted.color === color),
  )
  return (
    <span className={styles.bar} style={{ '--bar-length': beerCount / longest }}>
      {parts.map((part) => (
        <span
          key={part.color}
          className={styles.part}
          style={{
            '--side-color': `var(--beer-${part.color ?? 'uncolored'})`,
            flexGrow: part.beerCount,
          }}
        />
      ))}
    </span>
  )
}

function PlaceRow({ pile, longest }: BarOfColorsProps) {
  return (
    <Link className={styles.link} {...useRankedLink(pile)}>
      <span className={styles.rank}>{pile.rank}</span>
      <MemberBadge member={pile} />
      <span className={styles.words}>
        <RankedName pile={pile} />
        <BarOfColors pile={pile} longest={longest} />
      </span>
      <strong className={styles.count}>{pile.beerCount}</strong>
    </Link>
  )
}

export function OtherPlaces({ piles }: { readonly piles: readonly RankedPile[] }) {
  const { friends } = useTexts()
  const [address] = useSearchParams()
  const navigate = useNavigate()
  const listRef = useRef<HTMLOListElement>(null)
  const [first] = piles
  if (first === undefined) return null
  const isFolded = isLongRanking(piles) && address.get(LENGTH_KEY) !== WHOLE
  const rows = isFolded ? foldRanking(piles) : wholeRanking(piles)
  const unfold = async () => {
    await navigate(
      { search: `?${LENGTH_KEY}=${WHOLE}` },
      { replace: true, preventScrollReset: true, flushSync: true },
    )
    listRef.current?.querySelectorAll('a').item(firstHiddenPlace(rows)).focus()
  }
  return (
    <>
      <ol ref={listRef} className={styles.places} aria-label={friends.leaderboard}>
        {rows.map(({ pile, isAfterGap }, place) => (
          <NearbyItem
            key={pile.username}
            name={pile.username}
            place={place}
            className={clsx(styles.place, pile.isYou && styles.mine, isAfterGap && styles.afterGap)}
            style={{ '--arrival-rank': arrivalRank(place) }}
          >
            <PlaceRow pile={pile} longest={first.beerCount} />
          </NearbyItem>
        ))}
      </ol>
      {isFolded && (
        <Button variant="ghost" onClick={() => void unfold()}>
          {friends.seeWholeLeaderboard}
        </Button>
      )}
    </>
  )
}
