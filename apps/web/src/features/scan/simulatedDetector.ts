import type { Gtin } from '@/shared/domain/gtin'
import type { DetectedCode } from './detector'

const AIMING_MS = 1500

export function simulatedDetector(code: Gtin): { detect: () => Promise<DetectedCode[]> } {
  let aimedSince: number | null = null
  return {
    detect: () => {
      aimedSince ??= Date.now()
      if (Date.now() - aimedSince < AIMING_MS) return Promise.resolve([])
      aimedSince = null
      return Promise.resolve([{ rawValue: code, format: 'ean_13' }])
    },
  }
}
