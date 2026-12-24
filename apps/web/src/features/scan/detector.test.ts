import { prepareZXingModule, readBarcodes, type ReadResult } from 'zxing-wasm/reader'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine } from './detector'

vi.mock('zxing-wasm/reader')

class FakeBarcodeDetector {
  static getSupportedFormats() {
    return Promise.resolve(['ean_13'])
  }

  detect() {
    return Promise.resolve([])
  }
}

describe('pickEngine', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('prefers the native detector', async () => {
    vi.stubGlobal('BarcodeDetector', FakeBarcodeDetector)
    await expect(pickEngine()).resolves.toBe('native')
  })

  it('falls back on zxing without a native detector', async () => {
    await expect(pickEngine()).resolves.toBe('zxing')
  })

  it('falls back on zxing when the native detector cannot read EAN-13', async () => {
    vi.spyOn(FakeBarcodeDetector, 'getSupportedFormats').mockResolvedValue(['qr_code'])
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

const optionsUsed = () => vi.mocked(readBarcodes).mock.calls.map(([, options]) => options)

describe('the zxing detector', () => {
  const context = {
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    getImageData: vi.fn((_left: number, _top: number, width: number, height: number) => ({
      width,
      height,
    })),
  }
  const video = { videoWidth: 1000, videoHeight: 500 } as HTMLVideoElement

  const attempts = () =>
    context.getImageData.mock.calls.map(([, , width, height], index) => ({
      width,
      height,
      tilt: Math.round(((context.rotate.mock.calls[index]?.[0] ?? 0) * 180) / Math.PI),
    }))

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
      readResult({ isValid: true, text: '2000000000015', format: 'EAN13' }),
      readResult({ isValid: true, text: 'other', format: 'Codabar' }),
    ])
    const detector = await createDetector('zxing')
    await expect(detector.detect(video)).resolves.toEqual([
      { rawValue: '2000000000015', format: 'ean_13' },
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

  it('tilts the picture from one frame to the next, then starts again', async () => {
    const detector = await createDetector('zxing')
    for (let frame = 0; frame < 7; frame += 1) await detector.detect(video)
    expect(attempts()).toEqual([
      { width: 1500, height: 300, tilt: 0 },
      { width: 1000, height: 200, tilt: -15 },
      { width: 1000, height: 200, tilt: 15 },
      { width: 1000, height: 500, tilt: 0 },
      { width: 1000, height: 200, tilt: -30 },
      { width: 1000, height: 200, tilt: 30 },
      { width: 1500, height: 300, tilt: 0 },
    ])
  })

  it('turns the picture around the middle of the aiming area', async () => {
    const detector = await createDetector('zxing')
    await detector.detect(video)
    expect(context.translate).toHaveBeenCalledWith(750, 150)
    expect(context.scale).toHaveBeenCalledWith(1.5, 1.5)
    expect(context.drawImage).toHaveBeenCalledWith(video, -500, -250)
  })

  it('looks past a first code, since a QR code often sits next to the barcode', async () => {
    const detector = await createDetector('zxing')
    await detector.detect(video)
    expect(optionsUsed()[0]?.maxNumberOfSymbols).toBeGreaterThan(1)
  })

  it('leaves out UPC-E, which half an EAN-13 can pass for', async () => {
    const detector = await createDetector('zxing')
    await detector.detect(video)
    expect(optionsUsed()[0]?.formats).toEqual(['EAN13', 'EAN8', 'UPCA', 'QRCode'])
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
