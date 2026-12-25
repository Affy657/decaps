import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { vibrate } from '../../feedback/vibrations'
import { Cap } from '../Cap/Cap'
import { Card } from '../Card/Card'
import styles from './ChoiceCard.module.css'

type ChoiceCardProps = {
  readonly icon?: LucideIcon
  readonly group: string
  readonly chosen: boolean
  readonly onChoose: () => void
  readonly children: ReactNode
}

export function ChoiceCard({ icon: Icon, group, chosen, onChoose, children }: ChoiceCardProps) {
  const choose = () => {
    vibrate('tap')
    onChoose()
  }
  return (
    <Card>
      <label className={styles.choice}>
        <input
          type="radio"
          name={group}
          className={styles.radio}
          checked={chosen}
          onChange={choose}
        />
        {Icon && <Icon className={styles.icon} aria-hidden="true" />}
        <span className={styles.name}>{children}</span>
        <span className={styles.mark}>
          <Cap tone={chosen ? 'brown' : 'open'}>
            {chosen && <Check className={styles.check} aria-hidden="true" />}
          </Cap>
        </span>
      </label>
    </Card>
  )
}
