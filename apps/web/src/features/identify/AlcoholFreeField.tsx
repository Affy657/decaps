import { Toggle } from '@/shared/components/Toggle/Toggle'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AlcoholFreeField.module.css'

type AlcoholFreeFieldProps = {
  readonly on: boolean
  readonly onChange: (on: boolean) => void
}

export function AlcoholFreeField({ on, onChange }: AlcoholFreeFieldProps) {
  const { identify } = useTexts()
  return (
    <label className={styles.field}>
      <span className={styles.label}>{identify.alcoholFree}</span>
      <Toggle ariaLabel={identify.alcoholFree} on={on} onChange={onChange} />
    </label>
  )
}
