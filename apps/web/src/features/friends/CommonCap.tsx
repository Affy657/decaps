import { Link } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingInCap } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { commonBeersPath } from '@/shared/paths'
import styles from './CommonCap.module.css'

type CommonCapProps = {
  readonly username: string
  readonly beerCount: number
}

export function CommonCap({ username, beerCount }: CommonCapProps) {
  const { comparison } = useTexts()
  const cap = (
    <Cap tone="open">
      <strong className={styles.count} style={fittingInCap(String(beerCount))}>
        {beerCount}
      </strong>
      <span className={styles.words}>{comparison.inCommon}</span>
    </Cap>
  )
  return (
    <div className={styles.common}>
      {beerCount === 0 ? (
        cap
      ) : (
        <Link
          className={styles.link}
          to={commonBeersPath(username)}
          aria-label={comparison.beersInCommon(beerCount)}
        >
          {cap}
        </Link>
      )}
    </div>
  )
}
