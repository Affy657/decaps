import { Camera } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import { HeroFrame } from './HeroFrame'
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
      description={texts.scan.intro}
      picture={
        <ScanPicture icon={Camera}>
          <HeroFrame />
        </ScanPicture>
      }
    >
      <Button fullWidth loading={busy} onClick={onStart}>
        {texts.scan.start}
      </Button>
      <Button variant="ghost" fullWidth onClick={onType}>
        {texts.typeCode.title}
      </Button>
    </MessageScreen>
  )
}
