import { Camera } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BetterPhoto.module.css'

type BetterPhotoProps = {
  readonly address: string
  readonly onRetake: () => void
}

export function BetterPhoto({ address, onRetake }: BetterPhotoProps) {
  const { identify, suggestChange } = useTexts()
  return (
    <div>
      <p className={styles.title}>{suggestChange.newPhoto}</p>
      <div className={styles.photo}>
        <div className={styles.picture} role="img" aria-label={identify.photo}>
          <CrimpedFrame shape="portrait" photo={address} />
        </div>
        <div className={styles.retake}>
          <Button variant="secondary" fullWidth onClick={onRetake}>
            <Camera aria-hidden="true" />
            {suggestChange.retakePhoto}
          </Button>
        </div>
      </div>
    </div>
  )
}
