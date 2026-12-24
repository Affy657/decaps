import { Keyboard } from 'lucide-react'
import { AimFrame } from '@/shared/components/AimFrame/AimFrame'
import { Button } from '@/shared/components/Button/Button'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Viewfinder.module.css'

type ViewfinderProps = { readonly aiming: boolean; readonly onType: () => void }

export function Viewfinder({ aiming, onType }: ViewfinderProps) {
  const texts = useTexts()
  return (
    <div className={styles.viewfinder}>
      <div className={styles.instructions}>
        <StickerTitle>{texts.scan.aim}</StickerTitle>
        <p className={styles.hint}>{texts.scan.aimHint}</p>
      </div>
      <div className={styles.window}>
        <AimFrame shape="code" sweeping={aiming}>
          {!aiming && <Spinner size="lg" ariaLabel={texts.common.loading} />}
        </AimFrame>
      </div>
      {aiming && (
        <div className={styles.actions}>
          <Button variant="secondary" fullWidth onClick={onType}>
            <Keyboard aria-hidden="true" />
            {texts.typeCode.title}
          </Button>
        </div>
      )}
    </div>
  )
}
