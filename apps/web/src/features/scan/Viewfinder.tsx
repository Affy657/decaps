import { Flashlight, FlashlightOff, Keyboard } from 'lucide-react'
import { AimFrame } from '@/shared/components/AimFrame/AimFrame'
import { Button } from '@/shared/components/Button/Button'
import { LightButton } from '@/shared/components/LightButton/LightButton'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Light } from '@/shared/useLight'
import { cameraAtTop } from '@/shared/topOfScreen'
import { useNeedsHelp } from './useNeedsHelp'
import styles from './Viewfinder.module.css'

type ViewfinderProps = {
  readonly aiming: boolean
  readonly light: Light
  readonly onToggleLight: () => void
  readonly onType: () => void
}

type WideLightProps = {
  readonly isLit: boolean
  readonly onToggle: () => void
}

function WideLight({ isLit, onToggle }: WideLightProps) {
  const texts = useTexts()
  const Icon = isLit ? FlashlightOff : Flashlight
  return (
    <Button fullWidth onClick={onToggle}>
      <Icon aria-hidden="true" />
      {isLit ? texts.scan.lightOff : texts.scan.lightOn}
    </Button>
  )
}

export function Viewfinder({ aiming, light, onToggleLight, onType }: ViewfinderProps) {
  const texts = useTexts()
  const needsHelp = useNeedsHelp(aiming)
  const isLit = light === 'on'
  const canLight = aiming && light !== 'absent'
  return (
    <div ref={cameraAtTop} className={styles.viewfinder} data-own-scheme>
      <div className={styles.instructions} aria-live="polite">
        <StickerTitle>{needsHelp ? texts.scan.closer : texts.scan.aim}</StickerTitle>
        {needsHelp && <p className={styles.hint}>{texts.scan.closerHint}</p>}
      </div>
      <div className={styles.window}>
        <AimFrame sweeping={aiming}>
          {!aiming && <Spinner size="lg" ariaLabel={texts.common.loading} />}
        </AimFrame>
      </div>
      {canLight && <LightButton light={light} onToggle={onToggleLight} />}
      {aiming && (
        <div className={styles.actions}>
          {needsHelp && canLight && <WideLight isLit={isLit} onToggle={onToggleLight} />}
          <Button variant="secondary" fullWidth onClick={onType}>
            <Keyboard aria-hidden="true" />
            {texts.typeCode.title}
          </Button>
        </div>
      )}
    </div>
  )
}
