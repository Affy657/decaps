import { Beer } from 'lucide-react'
import type { ReactNode } from 'react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import styles from './BeerWords.module.css'
import type { BeerChoice } from './drink'

type BeerWordsProps = {
  readonly choice: BeerChoice | undefined
  readonly name: string
  readonly children?: ReactNode
}

export function BeerWords({ choice, name, children }: BeerWordsProps) {
  return (
    <>
      <span className={styles.picture}>
        {choice === undefined ? (
          <CrimpedFrame
            shape="portrait"
            fallback={<Beer className={styles.icon} aria-hidden="true" />}
          />
        ) : (
          <BeerFrame beer={choice.beer} format={choice.format} />
        )}
      </span>
      <span className={styles.words}>
        <span className={styles.name}>{name}</span>
        {children !== undefined && <span className={styles.facts}>{children}</span>}
      </span>
    </>
  )
}
