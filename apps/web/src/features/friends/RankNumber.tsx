import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { useTexts } from '@/shared/i18n/useTexts'
import type { NumberName } from '@/shared/shownNumbers'
import styles from './RankNumber.module.css'

type RankNumberProps = { readonly rank: number; readonly risesAs?: NumberName }

export function RankNumber({ rank, risesAs }: RankNumberProps) {
  const { friends } = useTexts()
  const { digits, suffix } = friends.rank(rank)
  return (
    <strong className={styles.rank}>
      {risesAs === undefined ? (
        digits
      ) : (
        <RisingNumber
          key={risesAs}
          name={risesAs}
          value={rank}
          write={(value) => friends.rank(value).digits}
          isRank
        />
      )}
      {suffix !== '' && <sup className={styles.suffix}>{suffix}</sup>}
    </strong>
  )
}
