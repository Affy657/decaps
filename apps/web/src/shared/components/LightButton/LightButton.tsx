import { Flashlight, FlashlightOff } from 'lucide-react'
import { useTexts } from '../../i18n/useTexts'
import type { Light } from '../../useLight'
import { IconButton } from '../IconButton/IconButton'
import styles from './LightButton.module.css'

type LightButtonProps = {
  readonly light: Light
  readonly onToggle: () => void
}

export function LightButton({ light, onToggle }: LightButtonProps) {
  const { scan } = useTexts()
  if (light === 'absent') return null
  const isLit = light === 'on'
  return (
    <div className={styles.corner}>
      <IconButton
        icon={isLit ? FlashlightOff : Flashlight}
        ariaLabel={isLit ? scan.lightOff : scan.lightOn}
        variant={isLit ? 'highlighted' : 'raised'}
        onClick={onToggle}
      />
    </div>
  )
}
