import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import { useId } from 'react'
import type { BadgeColor } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BadgeChoice.module.css'

const BADGE_COLORS: readonly BadgeColor[] = ['black', 'blonde', 'amber', 'red', 'brown', 'green']

type BadgeChoiceProps = {
  readonly value: BadgeColor
  readonly onChange: (color: BadgeColor) => void
}

export function BadgeChoice({ value, onChange }: BadgeChoiceProps) {
  const { newProfile } = useTexts()
  const name = useId()
  return (
    <fieldset className={styles.choice}>
      <legend className={styles.legend}>{newProfile.badgeColor}</legend>
      <div className={styles.colors}>
        {BADGE_COLORS.map((color) => (
          <label key={color} className={styles.color}>
            <input
              className={styles.input}
              type="radio"
              name={name}
              aria-label={newProfile.badgeColors[color]}
              checked={color === value}
              onChange={() => onChange(color)}
            />
            <Badge color={color}>
              <Check className={clsx(styles.check, color === value && styles.chosen)} />
            </Badge>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
