import { Beer, Zap } from 'lucide-react'
import { Chip } from '@/shared/components/Chip/Chip'
import { useTexts } from '@/shared/i18n/useTexts'
import { ADDED_KINDS, type AddedKind } from './draft'
import styles from './KindField.module.css'

const ICONS = { beer: Beer, energyDrink: Zap } as const

type KindFieldProps = {
  readonly kind: AddedKind
  readonly onChange: (kind: AddedKind) => void
}

export function KindField({ kind, onChange }: KindFieldProps) {
  const { identify } = useTexts()
  return (
    <fieldset className={styles.kinds} aria-label={identify.kind}>
      {ADDED_KINDS.map((choice) => {
        const Icon = ICONS[choice]
        return (
          <Chip key={choice} selected={choice === kind} onClick={() => onChange(choice)}>
            <Icon className={styles.icon} aria-hidden="true" />
            {identify.kinds[choice]}
          </Chip>
        )
      })}
    </fieldset>
  )
}
