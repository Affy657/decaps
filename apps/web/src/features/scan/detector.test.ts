import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine } from './detector'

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
