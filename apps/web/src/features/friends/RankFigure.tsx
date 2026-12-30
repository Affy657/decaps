import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { useTexts } from '@/shared/i18n/useTexts'
import type { NumberName } from '@/shared/shownNumbers'
import styles from './RankFigure.module.css'

type RankFigureProps = {
  readonly rank: number
  readonly risesAs: NumberName
  readonly children: string
}

export function RankFigure({ rank, risesAs, children }: RankFigureProps) {
  const { friends } = useTexts()
  const { suffix } = friends.rank(rank)
  return (
    <span className={styles.figure}>
      <strong className={styles.rank}>
        <RisingNumber
          name={risesAs}
          value={rank}
          write={(value) => friends.rank(value).digits}
          isRank
        />
        {suffix !== '' && <sup className={styles.suffix}>{suffix}</sup>}
      </strong>{' '}
      {children}
    </span>
  )
}
