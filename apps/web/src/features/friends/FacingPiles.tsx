import { pileCaps } from '@/features/beers/pileCaps'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { CommonCap } from './CommonCap'
import type { MemberStatistics } from './comparison'
import styles from './FacingPiles.module.css'
import { GhostPile } from './GhostPile'

const TALLEST_PILE = 14
const GHOST_HEIGHTS = { left: 12, right: 9 }

type FacingPilesProps = {
  readonly mine: MemberStatistics
  readonly theirs: MemberStatistics
  readonly commonBeerCount: number
}

export function FacingPiles({ mine, theirs, commonBeerCount }: FacingPilesProps) {
  const { comparison, friends } = useTexts()
  const tallest = Math.max(mine.beerCount, theirs.beerCount)
  const pileOf = (name: string, member: MemberStatistics) => (
    <li className={styles.pile} aria-label={friends.pile(name, member.beerCount)}>
      <MemberBadge member={member} />
      <strong className={styles.count} style={fittingWords(String(member.beerCount))}>
        {member.beerCount}
      </strong>
      <PileOfCaps falling loose caps={pileCaps(member.colors, tallest, TALLEST_PILE)} />
    </li>
  )
  return (
    <ul className={styles.piles} aria-label={comparison.collections}>
      {pileOf(friends.you, mine)}
      <li className={styles.common} aria-label={comparison.beersInCommon(commonBeerCount)}>
        <CommonCap username={theirs.username} beerCount={commonBeerCount} />
      </li>
      {pileOf(theirs.username, theirs)}
    </ul>
  )
}

export function LoadingPiles() {
  const texts = useTexts()
  return (
    <div className={styles.piles}>
      <GhostPile height={GHOST_HEIGHTS.left} />
      <output className={styles.stacking}>{texts.friends.stacking}</output>
      <GhostPile height={GHOST_HEIGHTS.right} />
    </div>
  )
}
