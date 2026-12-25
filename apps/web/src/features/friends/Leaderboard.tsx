import { clsx } from 'clsx'
import { Link } from 'react-router'
import type { Pile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath, PATHS } from '@/shared/paths'
import styles from './Leaderboard.module.css'
import { pileCaps } from './pileCaps'
import { PileOfCaps } from './PileOfCaps'

type PileColumnProps = {
  readonly pile: Pile
  readonly tallest: number
}

export function PileColumn({ pile, tallest }: PileColumnProps) {
  const texts = useTexts()
  const { username, beerCount, colors, isYou } = pile
  const name = isYou ? texts.friends.you : username
  return (
    <Link
      className={styles.column}
      to={isYou ? PATHS.profile : memberPath(username)}
      aria-label={texts.friends.pile(name, beerCount)}
    >
      <MemberBadge member={pile} />
      <strong className={styles.count}>{beerCount}</strong>
      <PileOfCaps caps={pileCaps(colors, tallest)} />
      <span className={clsx(styles.name, isYou && styles.you)}>{name}</span>
    </Link>
  )
}

function showInTheMiddle(place: HTMLLIElement | null): void {
  const list = place?.parentElement
  if (!place || !list) return
  list.scrollLeft = place.offsetLeft - (list.clientWidth - place.offsetWidth) / 2
}

function rankIn(piles: readonly Pile[], { beerCount }: Pile): number {
  return 1 + piles.filter((other) => other.beerCount > beerCount).length
}

export function Leaderboard({ piles }: { readonly piles: readonly Pile[] }) {
  const texts = useTexts()
  const mine = piles.find(({ isYou }) => isYou)
  const tallest = Math.max(...piles.map(({ beerCount }) => beerCount))
  return (
    <>
      <ol className={styles.piles} aria-label={texts.friends.leaderboard}>
        {piles.map((pile) => (
          <li key={pile.username} ref={pile.isYou ? showInTheMiddle : undefined}>
            <PileColumn pile={pile} tallest={tallest} />
          </li>
        ))}
      </ol>
      {mine !== undefined && (
        <p className={styles.rank}>{texts.friends.yourRank(rankIn(piles, mine), piles.length)}</p>
      )}
      <p className={styles.rule}>{texts.friends.leaderboardRule}</p>
    </>
  )
}
