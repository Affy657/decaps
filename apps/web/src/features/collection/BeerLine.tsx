import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import textStyles from '@/styles/text.module.css'
import styles from './BeerLine.module.css'
import type { CollectedBeer } from './collectedBeer'
import { FormatsIcon } from './FormatsIcon'

type BeerLineProps = {
  readonly beer: CollectedBeer
  readonly format: BeerFormat
  readonly opens?: string
  readonly children?: ReactNode
}

export function BeerLine({ beer, format, opens, children }: BeerLineProps) {
  const texts = useTexts()
  const { name, color, formats } = beer
  return (
    <span className={styles.line} aria-hidden="true">
      <OpenedBeer beer={opens}>
        <span className={styles.picture}>
          <BeerFrame beer={beer} format={format} formatCount={formats.length} />
        </span>
      </OpenedBeer>
      <span className={styles.words}>
        <span className={clsx(textStyles.clamped, styles.name)}>{name}</span>
        <span className={styles.summary}>
          {color !== null && <span>{texts.beer.colors[color]}</span>}
          {formats.length > 1 && (
            <span className={styles.formats}>
              <FormatsIcon />
              <span>{formats.length}</span>
            </span>
          )}
        </span>
      </span>
      {children}
    </span>
  )
}
