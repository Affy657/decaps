import { Link } from 'react-router'
import type { WorldPlace } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { BEER_COLORS } from '@/shared/domain/beer'
import type { Statistic } from '@/shared/domain/statistic'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath, PATHS } from '@/shared/paths'
import type { NumberName } from '@/shared/shownNumbers'
import styles from './RankingRow.module.css'

const FROM_LEFT_TO_RIGHT = [...BEER_COLORS, null]
const SINGLE_PART = [{ color: 'amber', beerCount: 1 }] as const

type BarProps = {
  readonly place: WorldPlace
  readonly statistic: Statistic
  readonly longest: number
}

const partsOf = ({ colors }: WorldPlace, statistic: Statistic) =>
  statistic === 'beers'
    ? FROM_LEFT_TO_RIGHT.flatMap((color) => colors.filter((counted) => counted.color === color))
    : SINGLE_PART

function Bar({ place, statistic, longest }: BarProps) {
  const score = place.scores[statistic]
  if (score === 0) return null
  return (
    <span className={styles.bar} style={{ '--bar-length': score / longest }}>
      {partsOf(place, statistic).map((part) => (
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

export function RankingRow({ risesAs, ...bar }: BarProps & { readonly risesAs: NumberName }) {
  const { beer, common, friends } = useTexts()
  const { leaderboard } = usePageTexts()
  const { place, statistic } = bar
  const { username, isYou, rank } = place
  const score = place.scores[statistic]
  const name = isYou ? friends.you : username
  const written = leaderboard.scores[statistic](score)
  const isRanked = score > 0
  return (
    <Link
      className={styles.link}
      to={isYou ? PATHS.profile : memberPath(username)}
      aria-label={
        isRanked ? leaderboard.ranked(name, written, beer.rank(rank)) : `${name}, ${written}`
      }
    >
      <span className={styles.rank}>{isRanked && rank}</span>
      <MemberBadge member={place} />
      <span className={styles.words}>
        <span className={styles.name}>{name}</span>
        <Bar {...bar} />
      </span>
      <strong className={styles.count}>
        {isYou ? (
          <RisingNumber name={risesAs} value={score} write={common.number} />
        ) : (
          common.number(score)
        )}
      </strong>
    </Link>
  )
}
