import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ExperienceGains, FirstTimes } from '@/shared/api/client'
import { capitalized } from '@/shared/capitalized'
import { Cap } from '@/shared/components/Cap/Cap'
import { BEER_COLORS, BEER_STYLES } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import capTones from './capTones.module.css'
import styles from './MyFirstTimes.module.css'

type LineProps = {
  readonly title: string
  readonly gain: number
  readonly count: string | number
}

function Line({ title, gain, count }: LineProps) {
  const { newBeer } = useTexts()
  return (
    <div className={styles.line}>
      <h4 className={styles.subtitle}>{title}</h4>
      <span className={styles.gain}>{newBeer.earned(gain)}</span>
      <strong className={styles.count}>{count}</strong>
    </div>
  )
}

function Done(): ReactNode {
  const { firstTimes } = useTexts()
  return <Check className={styles.check} role="img" aria-label={firstTimes.done} />
}

type MyFirstTimesProps = {
  readonly firstTimes: FirstTimes
  readonly gains: ExperienceGains
}

export function MyFirstTimes({ firstTimes: found, gains }: MyFirstTimesProps) {
  const { beer, firstTimes } = useTexts()
  const { colors, styles: beerStyles, brandCount } = found
  return (
    <section className={styles.firstTimes}>
      <h3 className={styles.title}>{firstTimes.title}</h3>
      <Line
        title={firstTimes.colors}
        gain={gains.newColor}
        count={firstTimes.outOf(colors.length, BEER_COLORS.length)}
      />
      <ul className={styles.colors} aria-label={firstTimes.colors}>
        {BEER_COLORS.map((color) => (
          <li
            key={color}
            className={colors.includes(color) ? capTones[color] : styles.missingColor}
          >
            <Cap>{colors.includes(color) && <Done />}</Cap>
            {beer.colors[color]}
          </li>
        ))}
      </ul>
      <Line
        title={firstTimes.styles}
        gain={gains.newStyle}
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
      <Line title={firstTimes.brands} gain={gains.newBrand} count={brandCount} />
    </section>
  )
}
