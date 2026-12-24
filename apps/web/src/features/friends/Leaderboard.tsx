import { clsx } from 'clsx'
import { Link } from 'react-router'
import type { Pile } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './Leaderboard.module.css'
import { memberPath } from './memberPath'
import { pileCaps } from './pileCaps'
import { PileOfCaps } from './PileOfCaps'

type PileColumnProps = {
  readonly pile: Pile
  readonly tallest: number
}

export function PileColumn({ pile, tallest }: PileColumnProps) {
  const texts = useTexts()
  const { username, badgeColor, beerCount, colors, isYou } = pile
  const name = isYou ? texts.friends.you : username
  return (
    <Link
      className={styles.column}
      to={isYou ? PATHS.profile : memberPath(username)}
      aria-label={texts.friends.pile(name, beerCount)}
    >
      <Badge color={badgeColor}>{initialOf(username)}</Badge>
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
