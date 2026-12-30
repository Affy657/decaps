import type { NumberName } from '@/shared/shownNumbers'
import styles from './RankFigure.module.css'
import { RankNumber } from './RankNumber'

type RankFigureProps = {
  readonly rank: number
  readonly risesAs: NumberName
  readonly children: string
}

export function RankFigure({ rank, risesAs, children }: RankFigureProps) {
  return (
    <span className={styles.figure}>
      <RankNumber rank={rank} risesAs={risesAs} /> {children}
    </span>
  )
}
