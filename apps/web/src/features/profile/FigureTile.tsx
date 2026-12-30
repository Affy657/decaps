import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { fittingWords } from '@/shared/fittingWords'
import styles from './FigureTile.module.css'

type FigureTileProps = {
  readonly value: string
  readonly noun: string
  readonly picture: ReactNode
  readonly to?: string
  readonly onOpen?: () => void
}

export function FigureTile({ value, noun, picture, to, onOpen }: FigureTileProps) {
  const figure = (
    <>
      <span className={styles.picture} aria-hidden="true">
        {picture}
      </span>
      <strong className={styles.value} style={fittingWords(value)}>
        {value}
      </strong>{' '}
      <span>{noun}</span>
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
