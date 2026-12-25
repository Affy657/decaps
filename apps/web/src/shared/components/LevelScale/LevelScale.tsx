import type { LucideIcon } from 'lucide-react'
import { useId, type KeyboardEvent } from 'react'
import { INTENSITIES, type Intensity } from '../../domain/taste'
import { vibrate } from '../../feedback/vibrations'
import { Cap } from '../Cap/Cap'
import { CoveringRadio } from '../CoveringRadio/CoveringRadio'
import styles from './LevelScale.module.css'

type LevelScaleProps = {
  readonly icon: LucideIcon
  readonly name: string
  readonly value: Intensity | null
  readonly formatLevel: (level: Intensity) => string
  readonly onChange: (level: Intensity | null) => void
}

export function LevelScale({ icon: Icon, name, value, formatLevel, onChange }: LevelScaleProps) {
  const id = useId()
  const select = (level: Intensity | null) => {
    vibrate('tap')
    onChange(level)
  }
  const clearWithSpace = (event: KeyboardEvent) => {
    if (event.key !== ' ') return
    event.preventDefault()
    select(null)
  }
  return (
    <div role="radiogroup" aria-labelledby={id} className={styles.scale}>
      <span id={id} className={styles.name}>
        <Icon className={styles.icon} aria-hidden="true" />
        {name}
      </span>
      <span className={styles.levels}>
        {INTENSITIES.map((level) => (
          <label key={level} className={styles.level}>
            <Cap tone={value !== null && level <= value ? 'brown' : 'open'} />
            <CoveringRadio
              name={id}
              aria-label={formatLevel(level)}
              checked={level === value}
              onChange={() => select(level)}
              onClick={level === value ? () => select(null) : undefined}
              onKeyDown={level === value ? clearWithSpace : undefined}
            />
          </label>
        ))}
      </span>
    </div>
  )
}
