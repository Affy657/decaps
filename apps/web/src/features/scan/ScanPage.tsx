import { Camera, CameraOff, CircleHelp } from 'lucide-react'
import { photoOf } from '@/features/beers/beerPhotos'
import { useBeerByCode } from '@/features/beers/useBeerByCode'
import { Button } from '@/shared/components/Button/Button'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import { BarcodeCard } from './BarcodeCard'
import { ScanOutcome } from './ScanOutcome'
import styles from './ScanPage.module.css'
import { ScanPicture } from './ScanPicture'
import { useBarcodeScanner, type ScannerError, type ScannerStatus } from './useBarcodeScanner'
import { Viewfinder } from './Viewfinder'

const HERO_PHOTO = photoOf({ name: 'La Factice Blonde', container: 'can50' })

function HeroFrame({ muted = false }: { readonly muted?: boolean }) {
  return <CrimpedFrame muted={muted} {...(HERO_PHOTO !== undefined && { photo: HERO_PHOTO })} />
}

function CameraRequest({
  busy,
  onStart,
}: {
  readonly busy: boolean
  readonly onStart: () => void
}) {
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
    </MessageScreen>
  )
}

type CameraProblemProps = {
  readonly error: ScannerError
  readonly onRetry: () => void
}

function CameraProblem({ error, onRetry }: CameraProblemProps) {
  const texts = useTexts()
  const isReader = error === 'reader-failed'
  return (
    <MessageScreen
      tone="error"
      title={texts.scan.errors[error].title}
      description={texts.scan.errors[error].description}
      picture={
        <ScanPicture
          icon={isReader ? CircleHelp : CameraOff}
          tone="red"
          capPosition={isReader ? 'below' : 'corner'}
        >
          {isReader ? <BarcodeCard /> : <HeroFrame muted />}
        </ScanPicture>
      }
    >
      <Button fullWidth onClick={onRetry}>
        {texts.common.retry}
      </Button>
    </MessageScreen>
  )
}

const BEFORE_CAMERA: ReadonlySet<ScannerStatus> = new Set(['idle', 'starting'])

export function ScanPage() {
  const texts = useTexts()
  const { videoRef, status, error, gtin, start, scan } = useBarcodeScanner()
  const lookup = useBeerByCode(gtin)
  const isAiming = status === 'scanning'
  const isFilming = isAiming || lookup.isLooking
  const startCamera = () => void start()

  return (
    <main className={styles.page}>
      <video ref={videoRef} className={styles.video} muted playsInline />
      {!isFilming && <div className={styles.curtain} />}
      {isFilming && (
        <Viewfinder aiming={isAiming}>
          {lookup.isLooking && <Spinner size="lg" ariaLabel={texts.common.loading} />}
        </Viewfinder>
      )}
      <div className={styles.screen}>
        {BEFORE_CAMERA.has(status) && (
          <CameraRequest busy={status === 'starting'} onStart={startCamera} />
        )}
        {error !== null && <CameraProblem error={error} onRetry={startCamera} />}
        {gtin !== null && !isFilming && (
          <ScanOutcome gtin={gtin} lookup={lookup} onScanAgain={scan} />
        )}
      </div>
    </main>
  )
}
