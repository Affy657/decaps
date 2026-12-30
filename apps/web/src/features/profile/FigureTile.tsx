import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import type { NumberName } from '@/shared/shownNumbers'
import styles from './FigureTile.module.css'

const UNKNOWN = '\u00a0'

function GhostNumber() {
  return (
    <span className={styles.ghost} aria-hidden="true">
      <GhostLine length="full" />
    </span>
  )
}

type CountProps = {
  readonly count: number | undefined
  readonly risesAs?: NumberName | undefined
}

function Count({ count, risesAs }: CountProps) {
  const { common } = useTexts()
  if (count === undefined) return <GhostNumber />
  const { number: write } = common
  return risesAs === undefined ? (
    <>{write(count)}</>
  ) : (
    <RisingNumber name={risesAs} value={count} write={write} />
  )
}

type FigureTileProps = CountProps & {
  readonly noun: string
  readonly picture: ReactNode
  readonly to?: string
  readonly onOpen?: (() => void) | undefined
}

export function FigureTile({ count, risesAs, noun, picture, to, onOpen }: FigureTileProps) {
  const { common } = useTexts()
  const value = count === undefined ? UNKNOWN : common.number(count)
  const figure = (
    <>
      <span className={styles.picture} aria-hidden="true">
        {picture}
      </span>
      <strong className={styles.value} style={fittingWords(value)}>
        <Count count={count} risesAs={risesAs} />
      </strong>{' '}
      <span className={styles.noun} style={fittingWords(noun)}>
        {noun}
      </span>
    </>
  )
  if (to !== undefined) {
    return (
      <Link className={styles.figure} to={to}>
        {figure}
      </Link>
    )
  }
  if (onOpen !== undefined) {
    return (
      <button type="button" className={styles.figure} onClick={onOpen}>
        {figure}
      </button>
    )
  }
  return <div className={styles.figure}>{figure}</div>
}
