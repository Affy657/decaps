import { useEffect } from 'react'
import type { Gtin } from '@/shared/domain/gtin'
import { useSimulation } from '@/shared/simulation/useSimulation'
import type { ScannerStatus } from './useBarcodeScanner'

type SimulatedScanOptions = {
  readonly status: ScannerStatus
  readonly stopCamera: () => void
  readonly record: (gtin: Gtin) => void
}

export function useSimulatedScan({ status, stopCamera, record }: SimulatedScanOptions): void {
  const code = useSimulation()?.simulation.scannedCode ?? null
  const isWithoutCamera = status === 'idle' || status === 'error'

  useEffect(() => {
    if (code === null || !isWithoutCamera) return undefined
    const reading = setTimeout(() => {
      stopCamera()
      record(code)
    })
    return () => clearTimeout(reading)
  }, [code, isWithoutCamera, record, stopCamera])
}
