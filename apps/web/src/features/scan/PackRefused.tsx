import { X } from 'lucide-react'
import { photoOf } from '@/features/beers/beerPhotos'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useVibrationOnArrival } from '@/shared/feedback/useVibrationOnArrival'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './PackRefused.module.css'
import { ScanPicture } from './ScanPicture'

const BOTTLE = photoOf({ name: 'La Factice Blonde', format: 'bottle25' })

export function PackRefused({ onScanAgain }: { readonly onScanAgain: () => void }) {
  const texts = useTexts()
  useVibrationOnArrival('refused')
  return (
    <MessageScreen
      title={texts.pack.title}
      titleRef={focusOnMount}
      description={texts.pack.text}
      picture={
        <ScanPicture icon={X} tone="red" straight>
          <div className={styles.bottles}>
            {['left', 'right', 'front'].map((place) => (
              <img key={place} className={styles[place]} src={BOTTLE} alt="" />
            ))}
          </div>
        </ScanPicture>
      }
    >
      <Button fullWidth onClick={onScanAgain}>
        {texts.pack.scanBeer}
      </Button>
      <ButtonLink variant="ghost" to={PATHS.collection}>
        {texts.newBeer.seeCollection}
      </ButtonLink>
    </MessageScreen>
  )
}
