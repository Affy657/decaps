import { clsx } from 'clsx'
import { fittingInCap } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Rank.module.css'

export function Rank({ position }: { readonly position: number }) {
  const texts = useTexts()
  const rank = texts.beer.rank(position)
  return (
    <>
      <span className={clsx(styles.face, styles.brandFace)} aria-hidden="true">
        {texts.common.appName}
      </span>
      <span className={clsx(styles.face, styles.rankFace)}>
        <span className={styles.rank} style={fittingInCap(rank)}>
          {rank}
        </span>{' '}
        {texts.beer.noun}
      </span>
    </>
  )
}
