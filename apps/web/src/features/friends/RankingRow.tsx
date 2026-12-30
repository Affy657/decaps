import { Link } from 'react-router'
import type { WorldPlace } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { BEER_COLORS } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath, PATHS } from '@/shared/paths'
import type { NumberName } from '@/shared/shownNumbers'
import styles from './RankingRow.module.css'

const FROM_LEFT_TO_RIGHT = [...BEER_COLORS, null]

type RankingRowProps = {
  readonly place: WorldPlace
  readonly longest: number
}

function BarOfColors({ place: { colors, beerCount }, longest }: RankingRowProps) {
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

export function RankingRow({
  place,
  longest,
  risesAs,
}: RankingRowProps & { readonly risesAs: NumberName }) {
  const { beer, common, friends } = useTexts()
  const { username, beerCount, isYou, rank } = place
  const name = isYou ? friends.you : username
  return (
    <Link
      className={styles.link}
      to={isYou ? PATHS.profile : memberPath(username)}
      aria-label={friends.ranked(name, beerCount, beer.rank(rank))}
    >
      <span className={styles.rank}>{rank}</span>
      <MemberBadge member={place} />
      <span className={styles.words}>
        <span className={styles.name}>{name}</span>
        <BarOfColors place={place} longest={longest} />
      </span>
      <strong className={styles.count}>
        {isYou ? (
          <RisingNumber name={risesAs} value={beerCount} write={common.number} />
        ) : (
          common.number(beerCount)
        )}
      </strong>
    </Link>
  )
}
