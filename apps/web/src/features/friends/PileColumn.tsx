import { Link } from 'react-router'
import { pileCaps } from '@/features/beers/pileCaps'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingInCap, fittingWords } from '@/shared/fittingWords'
import styles from './PileColumn.module.css'
import { RankedName } from './RankedName'
import type { RankedPile } from './ranking'
import { useRankedLink } from './useRankedLink'
import { useSwayFirst } from './useSwayFirst'

type PileColumnProps = {
  readonly pile: RankedPile
  readonly tallest: number
  readonly capsOfTallest: number
  readonly falling: boolean
}

export function PileColumn({ pile, tallest, capsOfTallest, falling }: PileColumnProps) {
  const { beerCount, colors, rank } = pile
  const link = useRankedLink(pile)
  const { swayFirst, openOnceStill } = useSwayFirst(link.to)
  return (
    <Link className={styles.column} {...link}>
      <span className={styles.badge}>
        <MemberBadge member={pile} />
        <span className={styles.rank} style={fittingInCap(String(rank))}>
          <Cap>{rank}</Cap>
        </span>
      </span>
      <strong className={styles.count} style={fittingWords(String(beerCount))}>
        {beerCount}
      </strong>
      <span
        className={styles.touchable}
        aria-hidden="true"
        onClick={swayFirst}
        onAnimationEnd={openOnceStill}
      >
        <PileOfCaps loose falling={falling} caps={pileCaps(colors, tallest, capsOfTallest)} />
      </span>
      <span className={styles.name}>
        <RankedName pile={pile} />
      </span>
    </Link>
  )
}
