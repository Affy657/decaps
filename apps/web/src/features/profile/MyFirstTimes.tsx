import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import type { FirstTimes } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { Cap } from '@/shared/components/Cap/Cap'
import { BEER_COLORS, BEER_STYLES } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import colorStyles from './BeerColors.module.css'
import styles from './MyFirstTimes.module.css'

type LineProps = {
  readonly title: string
  readonly count: string | number
}

function Line({ title, count }: LineProps) {
  return (
    <div className={styles.line}>
      <h4 className={styles.subtitle}>{title}</h4>
      <strong className={styles.count}>{count}</strong>
    </div>
  )
}

function Done(): ReactNode {
  const { firstTimes } = useTexts()
  return <Check className={styles.check} role="img" aria-label={firstTimes.done} />
}

export function MyFirstTimes({ colors, styles: beerStyles, brandCount }: Readonly<FirstTimes>) {
  const { beer, firstTimes } = useTexts()
  return (
    <section className={styles.firstTimes}>
      <h3 className={styles.title}>{firstTimes.title}</h3>
      <Line title={firstTimes.colors} count={firstTimes.outOf(colors.length, BEER_COLORS.length)} />
      <ul className={styles.colors} aria-label={firstTimes.colors}>
        {BEER_COLORS.map((color) => (
          <li
            key={color}
            className={colors.includes(color) ? colorStyles[color] : styles.missingColor}
          >
            <Cap>{colors.includes(color) && <Done />}</Cap>
            {beer.colors[color]}
          </li>
        ))}
      </ul>
      <Line
        title={firstTimes.styles}
        count={firstTimes.outOf(beerStyles.length, BEER_STYLES.length)}
      />
      <ul className={styles.styles} aria-label={firstTimes.styles}>
        {BEER_STYLES.map((style) => (
          <li
            key={style}
            className={clsx(styles.style, !beerStyles.includes(style) && styles.missingStyle)}
          >
            {beerStyles.includes(style) && <Done />}
            {capitalized(beer.styles[style])}
          </li>
        ))}
      </ul>
      <Line title={firstTimes.brands} count={brandCount} />
    </section>
  )
}
