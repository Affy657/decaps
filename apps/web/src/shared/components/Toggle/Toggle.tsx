import { vibrate } from '../../feedback/vibrations'
import { Cap } from '../Cap/Cap'
import styles from './Toggle.module.css'

const IPHONE_SWITCH = { switch: '' }

type ToggleProps = {
  readonly ariaLabel: string
  readonly on: boolean
  readonly onChange: (on: boolean) => void
}

export function Toggle({ ariaLabel, on, onChange }: ToggleProps) {
  const change = () => {
    onChange(!on)
    vibrate('tap')
  }
  return (
    <span className={styles.toggle}>
      <input
        type="checkbox"
        role="switch"
        {...IPHONE_SWITCH}
        className={styles.control}
        aria-label={ariaLabel}
        aria-checked={on}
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
