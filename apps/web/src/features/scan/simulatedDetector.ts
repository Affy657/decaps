import type { Gtin } from '@/shared/domain/gtin'
import type { DetectedCode } from './detector'

const AIMING_MS = 1500
const READING_MS = 1000

export function simulatedDetector(code: Gtin): { detect: () => Promise<DetectedCode[]> } {
  let aimedSince: number | null = null
  return {
    detect: () => {
      aimedSince ??= Date.now()
      const elapsed = (Date.now() - aimedSince) % (AIMING_MS + READING_MS)
      return Promise.resolve(elapsed < AIMING_MS ? [] : [{ rawValue: code, format: 'ean_13' }])
    },
  }
}
