import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { fittingWords } from '@/shared/fittingWords'
import styles from './FigureTile.module.css'

type FigureTileProps = {
  readonly value: string
  readonly noun: string
  readonly picture: ReactNode
} & ({ readonly to: string } | { readonly onOpen: () => void })

export function FigureTile({ value, noun, picture, ...action }: FigureTileProps) {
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
  return 'to' in action ? (
    <Link className={styles.figure} to={action.to}>
      {figure}
    </Link>
  ) : (
    <button type="button" className={styles.figure} onClick={action.onOpen}>
      {figure}
    </button>
  )
}
