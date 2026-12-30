import { Camera } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { AimFrame } from '@/shared/components/AimFrame/AimFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import { BarcodeCard } from './BarcodeCard'
import styles from './CameraRequest.module.css'
import { ScanPicture } from './ScanPicture'

type CameraRequestProps = {
  readonly busy: boolean
  readonly onStart: () => void
  readonly onType: () => void
}

export function CameraRequest({ busy, onStart, onType }: CameraRequestProps) {
  const texts = useTexts()
  return (
    <MessageScreen
      title={texts.scan.title}
      picture={
        <div className={styles.aim}>
          <ScanPicture icon={Camera}>
            <AimFrame look="drawn">
              <BarcodeCard />
            </AimFrame>
          </ScanPicture>
        </div>
      }
    >
      <Button fullWidth loading={busy} onClick={onStart}>
        {texts.scan.start}
      </Button>
      <Button variant="ghost" onClick={onType}>
        {texts.typeCode.title}
      </Button>
    </MessageScreen>
  )
}
