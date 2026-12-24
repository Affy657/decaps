import { prepareZXingModule, readBarcodes, type ReadResult } from 'zxing-wasm/reader'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine } from './detector'

vi.mock('zxing-wasm/reader')

class FakeBarcodeDetector {
  static supportedFormats = ['ean_13']

  static getSupportedFormats() {
    return Promise.resolve(FakeBarcodeDetector.supportedFormats)
  }

  detect() {
    return Promise.resolve([])
  }
}

describe('pickEngine', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    FakeBarcodeDetector.supportedFormats = ['ean_13']
  })

  it('prefers the native detector', async () => {
    vi.stubGlobal('BarcodeDetector', FakeBarcodeDetector)
    await expect(pickEngine()).resolves.toBe('native')
  })

  it('falls back on zxing without a native detector', async () => {
    await expect(pickEngine()).resolves.toBe('zxing')
  })

  it('falls back on zxing when the native detector cannot read EAN-13', async () => {
    FakeBarcodeDetector.supportedFormats = ['qr_code']
    vi.stubGlobal('BarcodeDetector', FakeBarcodeDetector)
    await expect(pickEngine()).resolves.toBe('zxing')
  })
})

describe('createDetector', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('builds the native detector', async () => {
    vi.stubGlobal('BarcodeDetector', FakeBarcodeDetector)
    await expect(createDetector('native')).resolves.toBeInstanceOf(FakeBarcodeDetector)
  })

  it('refuses the native engine when the browser has none', async () => {
    await expect(createDetector('native')).rejects.toThrow('BarcodeDetector')
  })
})

const readResult = (result: Partial<ReadResult>) => result as ReadResult

const binarizersUsed = () =>
  vi.mocked(readBarcodes).mock.calls.map(([, options]) => options?.binarizer)

describe('the zxing detector', () => {
  const context = {
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 })),
  }
  const video = { videoWidth: 1000, videoHeight: 500 } as HTMLVideoElement

  const areasRead = () =>
    context.drawImage.mock.calls.map(([, , top, , height, , , width]) => ({ top, height, width }))

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    )
    vi.mocked(readBarcodes).mockResolvedValue([])
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })

  it('names the formats like the native detector', async () => {
    vi.mocked(readBarcodes).mockResolvedValue([
      readResult({ isValid: true, text: '5410228142218', format: 'EAN13' }),
      readResult({ isValid: true, text: 'other', format: 'Codabar' }),
    ])
    const detector = await createDetector('zxing')
    await expect(detector.detect(video)).resolves.toEqual([
      { rawValue: '5410228142218', format: 'ean_13' },
      { rawValue: 'other', format: 'Codabar' },
    ])
  })

  it('drops a code that zxing read badly', async () => {
    vi.mocked(readBarcodes).mockResolvedValue([
      readResult({ isValid: false, text: '541', format: 'EAN13' }),
    ])
    const detector = await createDetector('zxing')
    await expect(detector.detect(video)).resolves.toEqual([])
  })

  it('reads the aiming area twice, then the whole image, and starts again', async () => {
    const detector = await createDetector('zxing')
    await Promise.all(Array.from({ length: 4 }, () => detector.detect(video)))
    expect(areasRead()).toEqual([
      { top: 40, height: 220, width: 2000 },
      { top: 40, height: 220, width: 3000 },
      { top: 0, height: 500, width: 1000 },
      { top: 40, height: 220, width: 2000 },
    ])
    expect(binarizersUsed()).toEqual([
      'LocalAverage',
      'FixedThreshold',
      'LocalAverage',
      'LocalAverage',
    ])
  })

  it('loads the reader from the app, not from a public server', async () => {
    await createDetector('zxing')
    const locateFile = vi.mocked(prepareZXingModule).mock.calls[0]?.[0]?.overrides?.locateFile
    expect(locateFile?.('zxing_reader.wasm', 'https://cdn.example/')).not.toContain('cdn.example')
    expect(locateFile?.('worker.js', '/assets/')).toBe('/assets/worker.js')
  })

  it('fails when the browser cannot read pixels', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    await expect(createDetector('zxing')).rejects.toThrow('canvas pixels')
  })
})
