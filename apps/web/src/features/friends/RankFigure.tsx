import { useTexts } from '@/shared/i18n/useTexts'
import styles from './RankFigure.module.css'

type RankFigureProps = {
  readonly rank: number
  readonly children: string
}

export function RankFigure({ rank, children }: RankFigureProps) {
  const { friends } = useTexts()
  const { digits, suffix } = friends.rank(rank)
  return (
    <span className={styles.figure}>
      <strong className={styles.rank}>
        {digits}
        {suffix !== '' && <sup className={styles.suffix}>{suffix}</sup>}
      </strong>{' '}
      {children}
    </span>
  )
}
