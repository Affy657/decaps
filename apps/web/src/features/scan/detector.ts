import { firstUsefulCode } from './scannedCode'

export type Engine = 'native' | 'zxing'

export type DetectedCode = { rawValue: string; format: string }

type Picture = HTMLVideoElement | ImageBitmap

export type Detector = { detect: (picture: Picture) => Promise<DetectedCode[]> }

type NativeDetector = {
  new (options: { formats: string[] }): Detector
  getSupportedFormats: () => Promise<string[]>
}

declare global {
  interface Window {
    BarcodeDetector?: NativeDetector
  }
}

type Area = { top: number; height: number }

type ZxingPass = { area: Area; scale: number; tilt: number }

const NATIVE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code']

const ZXING_FORMAT_NAMES: Record<string, string> = {
  EAN13: 'ean_13',
  EAN8: 'ean_8',
  UPCA: 'upc_a',
  QRCode: 'qr_code',
}

const MAX_CODES_PER_PICTURE = 4

const AIMING_AREA: Area = { top: 0.3, height: 0.4 }
const WHOLE_PICTURE: Area = { top: 0, height: 1 }

const FIRST_LIVE_PASS: ZxingPass = { area: AIMING_AREA, scale: 1.5, tilt: 0 }

const LIVE_PASSES: ZxingPass[] = [
  FIRST_LIVE_PASS,
  { area: AIMING_AREA, scale: 1, tilt: -15 },
  { area: AIMING_AREA, scale: 1, tilt: 15 },
  { area: WHOLE_PICTURE, scale: 1, tilt: 0 },
  { area: AIMING_AREA, scale: 1, tilt: -30 },
  { area: AIMING_AREA, scale: 1, tilt: 30 },
]

const PHOTO_ATTEMPTS = [
  { longestSide: 2400, tilt: 0 },
  { longestSide: 1600, tilt: -30 },
  { longestSide: 1600, tilt: 30 },
  { longestSide: 4000, tilt: 0 },
  { longestSide: 1600, tilt: -15 },
  { longestSide: 1600, tilt: 15 },
  { longestSide: 2400, tilt: -20 },
  { longestSide: 2400, tilt: 20 },
]

function photoPasses(photo: ImageBitmap): ZxingPass[] {
  return PHOTO_ATTEMPTS.map(({ longestSide, tilt }) => ({
    area: WHOLE_PICTURE,
    scale: Math.min(1, longestSide / Math.max(photo.width, photo.height)),
    tilt,
  }))
}

function livePassAt(index: number): ZxingPass {
  return LIVE_PASSES[index % LIVE_PASSES.length] ?? FIRST_LIVE_PASS
}

function isVideo(picture: Picture): picture is HTMLVideoElement {
  return 'videoWidth' in picture
}

function sizeOf(picture: Picture): { width: number; height: number } {
  if (isVideo(picture)) return { width: picture.videoWidth, height: picture.videoHeight }
  return { width: picture.width, height: picture.height }
}

function letThePageMove(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve)
  })
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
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
  await prepareZXingModule({
    overrides: {
      locateFile: (path: string, prefix: string) =>
        path.endsWith('.wasm') ? wasmUrl : prefix + path,
    },
    fireImmediately: true,
  })
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) throw new Error('The browser cannot read canvas pixels.')
  let passIndex = 0

  const picturePixels = (picture: Picture, { area, scale, tilt }: ZxingPass): ImageData => {
    const { width, height } = sizeOf(picture)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * area.height * scale)
    context.imageSmoothingQuality = 'high'
    context.translate(canvas.width / 2, canvas.height / 2)
    context.rotate(toRadians(tilt))
    context.scale(scale, scale)
    context.drawImage(picture, -width / 2, -height * (area.top + area.height / 2))
    return context.getImageData(0, 0, canvas.width, canvas.height)
  }

  const readCodes = async (picture: Picture, pass: ZxingPass): Promise<DetectedCode[]> => {
    const results = await readBarcodes(picturePixels(picture, pass), {
      formats: ['EAN13', 'EAN8', 'UPCA', 'QRCode'],
      binarizer: 'LocalAverage',
      tryHarder: true,
      tryRotate: true,
      tryInvert: false,
      tryDownscale: true,
      maxNumberOfSymbols: MAX_CODES_PER_PICTURE,
      textMode: 'Plain',
    })
    return results
      .filter((result) => result.isValid)
      .map((result) => ({
        rawValue: result.text,
        format: ZXING_FORMAT_NAMES[result.format] ?? result.format,
      }))
  }

  const readFrame = async (video: HTMLVideoElement): Promise<DetectedCode[]> => {
    const triedPass = passIndex
    passIndex += 1
    const codes = await readCodes(video, livePassAt(triedPass))
    if (firstUsefulCode(codes) !== null) passIndex = triedPass
    return codes
  }

  const readStill = async (
    photo: ImageBitmap,
    [pass, ...nextPasses]: ZxingPass[],
  ): Promise<DetectedCode[]> => {
    if (pass === undefined) return []
    const codes = await readCodes(photo, pass)
    if (firstUsefulCode(codes) !== null) return codes
    await letThePageMove()
    return readStill(photo, nextPasses)
  }

  return {
    detect: (picture) =>
      isVideo(picture) ? readFrame(picture) : readStill(picture, photoPasses(picture)),
  }
}

export async function createDetector(engine: Engine): Promise<Detector> {
  if (engine === 'zxing') return createZxingDetector()
  const native = nativeDetector()
  if (native === null) throw new Error('BarcodeDetector is not available.')
  return new native({ formats: NATIVE_FORMATS })
}
