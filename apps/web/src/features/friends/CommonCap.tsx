import { clsx } from 'clsx'
import type { MouseEvent } from 'react'
import { Link } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingInCap } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { commonBeersPath } from '@/shared/paths'
import styles from './CommonCap.module.css'
import { useCoinSpin } from './useCoinSpin'

type CommonCapProps = {
  readonly username: string
  readonly beerCount: number
}

const opensElsewhere = ({ ctrlKey, metaKey, shiftKey, altKey }: MouseEvent) =>
  ctrlKey || metaKey || shiftKey || altKey

export function CommonCap({ username, beerCount }: CommonCapProps) {
  const { comparison } = useTexts()
  const path = beerCount === 0 ? null : commonBeersPath(username)
  const { isSpinning, spin, settle } = useCoinSpin(path)
  const spinFirst = (event: MouseEvent) => {
    if (opensElsewhere(event)) return
    event.preventDefault()
    spin()
  }
  const cap = (
    <span className={clsx(styles.coin, isSpinning && styles.spinning)} onAnimationEnd={settle}>
      <Cap tone="open">
        <strong className={styles.count} style={fittingInCap(String(beerCount))}>
          {beerCount}
        </strong>
        <span className={styles.words}>{comparison.inCommon}</span>
      </Cap>
    </span>
  )
  return (
    <div className={styles.common}>
      {path === null ? (
        <div aria-hidden="true" onClick={spin}>
          {cap}
        </div>
      ) : (
        <Link
          className={styles.link}
          to={path}
          onClick={spinFirst}
          aria-label={comparison.beersInCommon(beerCount)}
        >
          {cap}
        </Link>
      )}
    </div>
  )
}
