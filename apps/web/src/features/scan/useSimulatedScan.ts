import { useEffect } from 'react'
import type { Gtin } from '@/shared/domain/gtin'
import { useSimulation } from '@/shared/simulation/useSimulation'

export function useSimulatedScan(stopCamera: () => void, record: (gtin: Gtin) => void): void {
  const code = useSimulation()?.simulation.scannedCode ?? null

  useEffect(() => {
    if (code === null) return undefined
    const reading = setTimeout(() => {
      stopCamera()
      record(code)
    })
    return () => clearTimeout(reading)
  }, [code, record, stopCamera])
}
