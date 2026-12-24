import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine } from './detector'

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
