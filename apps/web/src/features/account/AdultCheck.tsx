import { Check } from 'lucide-react'
import { useId } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AdultCheck.module.css'

type AdultCheckProps = {
  readonly checked: boolean
  readonly onChange: (checked: boolean) => void
}

export function AdultCheck({ checked, onChange }: AdultCheckProps) {
  const { newProfile } = useTexts()
  const hintId = useId()
  return (
    <div>
      <label className={styles.box}>
        <span className={styles.mark}>
          <input
            className={styles.input}
            type="checkbox"
            aria-describedby={hintId}
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
          />
          {checked && <Check className={styles.check} aria-hidden="true" />}
        </span>
        {newProfile.adult}
      </label>
      <p id={hintId} className={styles.hint}>
        {newProfile.adultHint}
      </p>
    </div>
  )
}
