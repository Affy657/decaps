import { X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { BackStep } from '@/shared/BackStep'
import { memberPath, PATHS } from '@/shared/paths'
import { CameraProblem } from './CameraProblem'
import { CameraRequest } from './CameraRequest'
import type { ScannedCode } from './scannedCode'
import { ScanOutcome } from './ScanOutcome'
import styles from './ScanPage.module.css'
import { TypeCode } from './TypeCode'
import { useBarcodeScanner, type ScannerStatus } from './useBarcodeScanner'
import { useScan } from './useScan'
import { useSimulatedScan } from './useSimulatedScan'
import { Viewfinder } from './Viewfinder'

type Camera = Omit<ReturnType<typeof useBarcodeScanner>, 'videoRef'>
type Scan = ReturnType<typeof useScan>

type AimingProps = {
  readonly camera: Camera
  readonly isSending: boolean
  readonly onCode: (code: ScannedCode) => void
  readonly onType: () => void
}

const isOpening = (status: ScannerStatus) => status === 'starting' || status === 'resuming'

const isFilming = (status: ScannerStatus) =>
  status === 'resuming' || status === 'scanning' || status === 'read'

function Aiming({ camera, isSending, onCode, onType }: AimingProps) {
  const { status, error, light, toggleLight } = camera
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
        onCode={onCode}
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

type CornerProps = {
  readonly scan: Scan
  readonly isAiming: boolean
}

function Corner({ scan, isAiming }: CornerProps) {
  if (!isAiming && scan.result?.kind !== 'failed') return null
  return (
    <div className={styles.corner}>
      <CloseButton />
    </div>
  )
}

export function ScanPage() {
  const scan = useScan()
  const { record } = scan
  const navigate = useNavigate()
  const open = useCallback(
    (code: ScannedCode) => {
      if (code.kind === 'beer') record(code.gtin)
      else void navigate(memberPath(code.username), { replace: true })
    },
    [navigate, record],
  )
  const { videoRef, ...camera } = useBarcodeScanner(open)
  useSimulatedScan({ status: camera.status, stopCamera: camera.stop, record })
  const [isTyping, setIsTyping] = useState(false)
  const { status } = camera
  const isSending = scan.request !== null
  const isSettled = scan.result !== null
  const isAiming = !isSettled && !isTyping

  const type = () => {
    setIsTyping(true)
    if (isOpening(status) || status === 'scanning') camera.stop()
  }
  const leaveTyping = () => {
    setIsTyping(false)
    scan.forget()
    if (status === 'stopped') camera.scan()
  }
  const scanAgain = () => {
    setIsTyping(false)
    scan.forget()
    camera.scan()
  }

  return (
    <main className={styles.page}>
      <video ref={videoRef} className={styles.video} muted playsInline />
      {!(isAiming && isFilming(status)) && <div className={styles.curtain} />}
      <div className={styles.screen}>
        {isAiming && <Aiming camera={camera} isSending={isSending} onCode={open} onType={type} />}
        {isTyping && !isSettled && (
          <>
            <BackStep onBack={leaveTyping} />
            <TypeCode sending={isSending} onCode={record} onBack={leaveTyping} />
          </>
        )}
        <ScanOutcome scan={scan} onIdentify={camera.stop} onScanAgain={scanAgain} />
      </div>
      <Corner scan={scan} isAiming={isAiming} />
    </main>
  )
}
