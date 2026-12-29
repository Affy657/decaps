import type { Gtin } from '@/shared/domain/gtin'
import type { Engine } from './detector'
import type { ScannedCode } from './scannedCode'

const PICTURES_THAT_AGREE: Record<Engine, number> = { native: 3, zxing: 2 }

type Agreement = {
  readonly isReachedBy: (code: ScannedCode) => boolean
  readonly startAgain: () => void
}

export function startAgreement(engine: Engine): Agreement {
  const pictures = new Map<Gtin, number>()
  return {
    isReachedBy: (code) => {
      if (code.kind === 'member') return true
      const count = (pictures.get(code.gtin) ?? 0) + 1
      pictures.set(code.gtin, count)
      return count >= PICTURES_THAT_AGREE[engine]
    },
    startAgain: () => pictures.clear(),
  }
}
