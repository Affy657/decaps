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

export function Leaderboard({ piles }: { readonly piles: readonly Pile[] }) {
  const texts = useTexts()
  const tallest = Math.max(...piles.map(({ beerCount }) => beerCount))
  return (
    <>
      <ol className={styles.piles} aria-label={texts.friends.leaderboard}>
        {piles.map((pile) => (
          <li key={pile.username}>
            <PileColumn pile={pile} tallest={tallest} />
          </li>
        ))}
      </ol>
      <p className={styles.rule}>{texts.friends.leaderboardRule}</p>
    </>
  )
}
