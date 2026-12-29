import { prepareZXingModule, readBarcodes, type ReadResult } from 'zxing-wasm/reader'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine, type Detector } from './detector'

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
    getImageData: vi.fn<(...area: [number, number, number, number]) => object>(() => ({})),
  }
  const video = { videoWidth: 1000, videoHeight: 500 } as HTMLVideoElement
  const photo = { width: 3000, height: 4000 } as ImageBitmap

  const film = async (detector: Detector, pictures: number): Promise<void> => {
    if (pictures === 0) return
    await detector.detect(video)
    await film(detector, pictures - 1)
  }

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
    await Promise.all(Array.from({ length: 7 }, () => detector.detect(video)))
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

  it('keeps the tilt that reads a code, so that the next picture can confirm it', async () => {
    const code = readResult({ isValid: true, text: '2000000000015', format: 'EAN13' })
    vi.mocked(readBarcodes).mockResolvedValueOnce([]).mockResolvedValue([code])
    const detector = await createDetector('zxing')
    await film(detector, 3)
    expect(attempts().map(({ tilt }) => tilt)).toEqual([0, -15, -15])
  })

  it('turns the picture around the middle of the aiming area', async () => {
    const detector = await createDetector('zxing')
    await detector.detect(video)
    expect(context.translate).toHaveBeenCalledWith(750, 150)
    expect(context.scale).toHaveBeenCalledWith(1.5, 1.5)
    expect(context.drawImage).toHaveBeenCalledWith(video, -500, -250)
  })

  it('tries a photo again, smaller, larger and tilted, until it reads a beer code', async () => {
    const detector = await createDetector('zxing')
    await expect(detector.detect(photo)).resolves.toEqual([])
    expect(attempts()).toEqual([
      { width: 1800, height: 2400, tilt: 0 },
      { width: 1200, height: 1600, tilt: -30 },
      { width: 1200, height: 1600, tilt: 30 },
      { width: 3000, height: 4000, tilt: 0 },
      { width: 1200, height: 1600, tilt: -15 },
      { width: 1200, height: 1600, tilt: 15 },
      { width: 1800, height: 2400, tilt: -20 },
      { width: 1800, height: 2400, tilt: 20 },
    ])
  })

  it('stops at the first attempt that reads a beer code on a photo', async () => {
    const qrCode = readResult({ isValid: true, text: 'https://example.com', format: 'QRCode' })
    const barcode = readResult({ isValid: true, text: '2000000000015', format: 'EAN13' })
    vi.mocked(readBarcodes).mockResolvedValueOnce([qrCode]).mockResolvedValueOnce([barcode])
    const detector = await createDetector('zxing')
    await expect(detector.detect(photo)).resolves.toEqual([
      { rawValue: '2000000000015', format: 'ean_13' },
    ])
    expect(readBarcodes).toHaveBeenCalledTimes(2)
  })

  it('stops at the first attempt that reads the profile of a friend on a photo', async () => {
    const text = `${window.location.origin}/Lucas`
    vi.mocked(readBarcodes).mockResolvedValueOnce([
      readResult({ isValid: true, text, format: 'QRCode' }),
    ])
    const detector = await createDetector('zxing')
    await expect(detector.detect(photo)).resolves.toEqual([{ rawValue: text, format: 'qr_code' }])
    expect(readBarcodes).toHaveBeenCalledOnce()
  })

  it('never enlarges a small photo', async () => {
    const detector = await createDetector('zxing')
    await detector.detect({ width: 800, height: 600 } as ImageBitmap)
    expect(attempts()[0]).toEqual({ width: 800, height: 600, tilt: 0 })
  })

  it('leaves the page free to move between two attempts on a photo', async () => {
    const detector = await createDetector('zxing')
    let attemptsBeforeTheTimer = 0
    setTimeout(() => {
      attemptsBeforeTheTimer = attempts().length
    })
    await detector.detect(photo)
    expect(attemptsBeforeTheTimer).toBe(1)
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

  it('fails right away when the reader does not load', async () => {
    vi.mocked(prepareZXingModule).mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(createDetector('zxing')).rejects.toThrow('Failed to fetch')
    expect(prepareZXingModule).toHaveBeenCalledWith(
      expect.objectContaining({ fireImmediately: true }),
    )
  })

  it('fails when the browser cannot read pixels', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    await expect(createDetector('zxing')).rejects.toThrow('canvas pixels')
  })
})
