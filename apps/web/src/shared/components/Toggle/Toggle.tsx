import { vibrate } from '../../feedback/vibrations'
import { Cap } from '../Cap/Cap'
import styles from './Toggle.module.css'

const NATIVE_SWITCH = { role: 'switch', switch: '' }

type ToggleProps = {
  readonly ariaLabel: string
  readonly describedBy?: string | undefined
  readonly on: boolean
  readonly onChange: (on: boolean) => void
}

export function Toggle({ ariaLabel, describedBy, on, onChange }: ToggleProps) {
  const change = () => {
    onChange(!on)
    vibrate('tap')
  }
  return (
    <span className={styles.toggle}>
      <input
        type="checkbox"
        {...NATIVE_SWITCH}
        className={styles.control}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        checked={on}
        onChange={change}
      />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.cap}>
          <Cap />
        </span>
      </span>
    </span>
  )
}
