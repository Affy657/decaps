import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import { useId } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerColorChoice.module.css'

type BeerColorChoiceProps = {
  readonly value: BeerColor | null
  readonly onChange: (color: BeerColor) => void
}

export function BeerColorChoice({ value, onChange }: BeerColorChoiceProps) {
  const { admin, beer } = useTexts()
  const name = useId()
  return (
    <fieldset className={styles.choice}>
      <legend className={styles.legend}>{admin.color}</legend>
      <div className={styles.colors}>
        {BEER_COLORS.map((color) => (
          <label
            key={color}
            className={clsx(styles.color, styles[color])}
            style={{ '--cap-color': `var(--beer-${color})` }}
          >
            <input
              className={styles.input}
              type="radio"
              name={name}
              checked={color === value}
              onChange={() => onChange(color)}
            />
            <Cap>
              <Check
                className={clsx(styles.check, color === value && styles.chosen)}
                aria-hidden="true"
              />
            </Cap>
            {beer.colors[color]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
