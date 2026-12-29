import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ContainerButton.module.css'
import type { AimedContainer } from './photoProblem'

const ICONS = { can: 'can50', bottle: 'bottle33' } as const

type ContainerButtonProps = {
  readonly container: AimedContainer
  readonly aimed: AimedContainer
  readonly onAim: (container: AimedContainer) => void
}

export function ContainerButton({ container, aimed, onAim }: ContainerButtonProps) {
  const { beer } = useTexts()
  const aim = () => {
    vibrate('tap')
    onAim(container)
  }
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={beer.containerKinds[container]}
      aria-pressed={container === aimed}
      onClick={aim}
    >
      <FormatIcon format={ICONS[container]} />
    </button>
  )
}
