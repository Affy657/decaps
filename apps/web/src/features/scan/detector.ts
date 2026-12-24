import type { ReaderOptions } from 'zxing-wasm/reader'

export type Engine = 'native' | 'zxing'

export type DetectedCode = { rawValue: string; format: string }

export type Detector = { detect: (source: HTMLVideoElement) => Promise<DetectedCode[]> }

type NativeDetector = {
  new (options: { formats: string[] }): Detector
  getSupportedFormats: () => Promise<string[]>
}

declare global {
  interface Window {
    BarcodeDetector?: NativeDetector
  }
}

type ZxingPass = {
  top: number
  height: number
  scale: number
  binarizer: NonNullable<ReaderOptions['binarizer']>
}

const NATIVE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code']

const AIMING_AREA = { top: 0.3, height: 0.4 }

const ZXING_FIRST_PASS: ZxingPass = {
  ...AIMING_AREA,
  scale: 2,
  binarizer: 'LocalAverage',
}

const ZXING_FORMAT_NAMES: Record<string, string> = {
  EAN13: 'ean_13',
  EAN8: 'ean_8',
  UPCA: 'upc_a',
  UPCE: 'upc_e',
  QRCode: 'qr_code',
}

const ZXING_PASSES = [
  ZXING_FIRST_PASS,
  { ...AIMING_AREA, scale: 3, binarizer: 'FixedThreshold' },
  { top: 0, height: 1, scale: 1, binarizer: 'LocalAverage' },
] satisfies ZxingPass[]

function zxingPassAt(index: number): ZxingPass {
  return ZXING_PASSES[index % ZXING_PASSES.length] ?? ZXING_FIRST_PASS
}

function nativeDetector(): NativeDetector | null {
  return window.BarcodeDetector ?? null
}

async function supportsNative(): Promise<boolean> {
  const native = nativeDetector()
  if (native === null) return false
  const formats = await native.getSupportedFormats()
  return formats.includes('ean_13')
}

export async function pickEngine(): Promise<Engine> {
  return (await supportsNative()) ? 'native' : 'zxing'
}

async function createZxingDetector(): Promise<Detector> {
  const [{ prepareZXingModule, readBarcodes }, { default: wasmUrl }] = await Promise.all([
    import('zxing-wasm/reader'),
    import('zxing-wasm/reader/zxing_reader.wasm?url'),
  ])
  prepareZXingModule({
    overrides: {
      locateFile: (path: string, prefix: string) =>
        path.endsWith('.wasm') ? wasmUrl : prefix + path,
    },
  })
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) throw new Error('The browser cannot read canvas pixels.')
  let passIndex = 0

  return {
    detect: async (video) => {
      const pass = zxingPassAt(passIndex)
      passIndex += 1
      const sourceTop = Math.round(video.videoHeight * pass.top)
      const sourceHeight = Math.round(video.videoHeight * pass.height)
      canvas.width = video.videoWidth * pass.scale
      canvas.height = sourceHeight * pass.scale
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.drawImage(
        video,
        0,
        sourceTop,
        video.videoWidth,
        sourceHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      )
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
        .filter((result) => result.isValid)
        .map((result) => ({
          rawValue: result.text,
          format: ZXING_FORMAT_NAMES[result.format] ?? result.format,
        }))
    },
  }
}

export async function createDetector(engine: Engine): Promise<Detector> {
  if (engine === 'zxing') return createZxingDetector()
  const native = nativeDetector()
  if (native === null) throw new Error('BarcodeDetector is not available.')
  return new native({ formats: NATIVE_FORMATS })
}
