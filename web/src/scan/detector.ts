import { prepareZXingModule, readBarcodes, type ReaderOptions } from 'zxing-wasm/reader'
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'

export type Engine = 'natif' | 'zxing'

export type DetectedCode = { rawValue: string; format: string }

export type Detector = { detect: (source: HTMLVideoElement) => Promise<DetectedCode[]> }

type NativeDetector = {
  new (options: { formats: string[] }): Detector
  getSupportedFormats: () => Promise<string[]>
}

type ZxingPass = { top: number; height: number; scale: number; binarizer: ReaderOptions['binarizer'] }

const NATIVE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code']

const ZXING_FORMAT_NAMES: Record<string, string> = {
  EAN13: 'ean_13',
  EAN8: 'ean_8',
  UPCA: 'upc_a',
  UPCE: 'upc_e',
  QRCode: 'qr_code',
}

const ZXING_PASSES: ZxingPass[] = [
  { top: 0.08, height: 0.44, scale: 2, binarizer: 'LocalAverage' },
  { top: 0.08, height: 0.44, scale: 3, binarizer: 'FixedThreshold' },
  { top: 0, height: 1, scale: 1, binarizer: 'LocalAverage' },
]

function nativeDetector(): NativeDetector | null {
  const candidate = (window as unknown as { BarcodeDetector?: NativeDetector }).BarcodeDetector
  return candidate ?? null
}

async function supportsNative(): Promise<boolean> {
  const native = nativeDetector()
  if (native === null) return false
  const formats = await native.getSupportedFormats()
  return formats.includes('ean_13')
}

export async function pickEngine(forced: Engine | null): Promise<Engine> {
  if (forced !== null) return forced
  return (await supportsNative()) ? 'natif' : 'zxing'
}

function createZxingDetector(): Detector {
  prepareZXingModule({
    overrides: {
      locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasmUrl : prefix + path),
    },
  })
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) throw new Error("Le navigateur ne permet pas d'analyser les images.")
  let passIndex = 0

  return {
    detect: async video => {
      const pass = ZXING_PASSES[passIndex % ZXING_PASSES.length]
      passIndex += 1
      const sourceTop = Math.round(video.videoHeight * pass.top)
      const sourceHeight = Math.round(video.videoHeight * pass.height)
      canvas.width = video.videoWidth * pass.scale
      canvas.height = sourceHeight * pass.scale
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.drawImage(video, 0, sourceTop, video.videoWidth, sourceHeight, 0, 0, canvas.width, canvas.height)
      const image = context.getImageData(0, 0, canvas.width, canvas.height)
      const results = await readBarcodes(image, {
        formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'QRCode'],
        binarizer: pass.binarizer,
        tryHarder: true,
        tryRotate: true,
        tryInvert: false,
        tryDownscale: true,
        maxNumberOfSymbols: 1,
        textMode: 'Plain',
      })
      return results
        .filter(result => result.isValid)
        .map(result => ({ rawValue: result.text, format: ZXING_FORMAT_NAMES[result.format] ?? result.format }))
    },
  }
}

export function createDetector(engine: Engine): Detector {
  if (engine === 'zxing') return createZxingDetector()
  const native = nativeDetector()
  if (native === null) throw new Error("Le moteur natif n'existe pas sur ce navigateur.")
  return new native({ formats: NATIVE_FORMATS })
}
