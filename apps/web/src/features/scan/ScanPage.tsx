import { FlaskConical, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { BackStep } from '@/shared/BackStep'
import { PATHS } from '@/shared/paths'
import { CameraProblem } from './CameraProblem'
import { CameraRequest } from './CameraRequest'
import { ScanOutcome } from './ScanOutcome'
import styles from './ScanPage.module.css'
import { SimulatedBeer } from './SimulatedBeer'
import { TypeCode } from './TypeCode'
import { useBarcodeScanner, type ScannerStatus } from './useBarcodeScanner'
import { useScan } from './useScan'
import { Viewfinder } from './Viewfinder'

type Camera = Omit<ReturnType<typeof useBarcodeScanner>, 'videoRef'>
type Scan = ReturnType<typeof useScan>

type AimingProps = {
  readonly camera: Camera
  readonly scan: Scan
  readonly onType: () => void
}

const isOpening = (status: ScannerStatus) => status === 'starting' || status === 'resuming'

const isFilming = (status: ScannerStatus) =>
  status === 'resuming' || status === 'scanning' || status === 'read'

function Aiming({ camera, scan, onType }: AimingProps) {
  const { status, error, light, toggleLight } = camera
  const isSending = scan.request !== null
  const start = () => {
    if (!isSending) void camera.start()
  }
  if (isFilming(status)) {
    return (
      <Viewfinder
        aiming={status === 'scanning'}
        light={light}
        onToggleLight={toggleLight}
        onType={onType}
      />
    )
  }
  if (error !== null) {
    return (
      <CameraProblem
        error={error}
        sending={isSending}
        onRetry={start}
        onType={onType}
        onCode={scan.record}
      />
    )
  }
  return <CameraRequest busy={status === 'starting'} onStart={start} onType={onType} />
}

function CloseButton() {
  const texts = useTexts()
  const navigate = useNavigate()
  return (
    <IconButton
      icon={X}
      ariaLabel={texts.common.close}
      variant="raised"
      onClick={() => void navigate(PATHS.collection)}
    />
  )
}

function SimulateButton({ onSimulate }: { readonly onSimulate: () => void }) {
  const texts = useTexts()
  const isAdmin = useProfile().data?.isAdmin === true
  if (!isAdmin) return null
  return (
    <IconButton
      icon={FlaskConical}
      ariaLabel={texts.scan.simulate}
      variant="raised"
      onClick={onSimulate}
    />
  )
}

type CornerProps = {
  readonly scan: Scan
  readonly isAiming: boolean
  readonly onSimulate: () => void
}

function Corner({ scan, isAiming, onSimulate }: CornerProps) {
  if (!isAiming && scan.result?.kind !== 'failed') return null
  return (
    <div className={styles.corner}>
      <CloseButton />
      {isAiming && scan.request === null && <SimulateButton onSimulate={onSimulate} />}
    </div>
  )
}

export function ScanPage() {
  const scan = useScan()
  const { videoRef, ...camera } = useBarcodeScanner(scan.record)
  const [isTyping, setIsTyping] = useState(false)
  const [isSimulating, setIsSimulating] = useState(false)
  const { status } = camera
  const isSettled = scan.result !== null
  const isAiming = !isSettled && !isTyping && !isSimulating

  const type = () => {
    setIsTyping(true)
    if (isOpening(status) || status === 'scanning') camera.stop()
  }
  const leaveTyping = () => {
    setIsTyping(false)
    scan.forget()
    if (status === 'stopped') camera.scan()
  }
  const simulate = () => {
    setIsSimulating(true)
    camera.stop()
  }
  const scanAgain = () => {
    setIsTyping(false)
    setIsSimulating(false)
    scan.forget()
    camera.scan()
  }

  return (
    <main className={styles.page}>
      <video ref={videoRef} className={styles.video} muted playsInline />
      {!(isAiming && isFilming(status)) && <div className={styles.curtain} />}
      <div className={styles.screen}>
        {isAiming && <Aiming camera={camera} scan={scan} onType={type} />}
        {isTyping && !isSettled && (
          <>
            <BackStep onBack={leaveTyping} />
            <TypeCode sending={scan.request !== null} onCode={scan.record} onBack={leaveTyping} />
          </>
        )}
        {isSimulating && <SimulatedBeer onScanAgain={scanAgain} />}
        <ScanOutcome scan={scan} onIdentify={camera.stop} onScanAgain={scanAgain} />
      </div>
      <Corner scan={scan} isAiming={isAiming} onSimulate={simulate} />
    </main>
  )
}
