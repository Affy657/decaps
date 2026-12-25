import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector, pickEngine, type Detector } from './detector'
import { readPhoto } from './readPhoto'

vi.mock('./detector')

const file = new Blob(['photo'])
const close = vi.fn()
const picture = { width: 3000, height: 4000, close } as unknown as ImageBitmap

const detect = vi.fn<Detector['detect']>()

describe('readPhoto', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(() => Promise.resolve(picture)),
    )
    vi.mocked(pickEngine).mockResolvedValue('zxing')
    vi.mocked(createDetector).mockResolvedValue({ detect })
    detect.mockResolvedValue([])
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('reads the code of the beer, with the engine of the camera', async () => {
    detect.mockResolvedValue([{ rawValue: '2000000000015', format: 'ean_13' }])
    await expect(readPhoto(file)).resolves.toEqual({ kind: 'beer', gtin: '02000000000015' })
    expect(createImageBitmap).toHaveBeenCalledWith(file)
    expect(createDetector).toHaveBeenCalledWith('zxing')
    expect(detect).toHaveBeenCalledWith(picture)
  })

  it('reads the profile of a friend', async () => {
    const rawValue = `${window.location.origin}/Lucas`
    detect.mockResolvedValue([{ rawValue, format: 'qr_code' }])
    await expect(readPhoto(file)).resolves.toEqual({ kind: 'member', username: 'Lucas' })
  })

  it('finds nothing on a photo without a code', async () => {
    await expect(readPhoto(file)).resolves.toBeNull()
  })

  it('finds nothing in a file that is not a picture', async () => {
    vi.mocked(createImageBitmap).mockRejectedValue(new DOMException('Bad', 'InvalidStateError'))
    await expect(readPhoto(file)).resolves.toBeNull()
  })

  it('tells when the reader does not load, which another photo would not solve', async () => {
    vi.mocked(createDetector).mockRejectedValue(new Error('No network'))
    await expect(readPhoto(file)).rejects.toThrow('No network')
  })

  it('frees the memory of the picture, even when the reader fails', async () => {
    detect.mockRejectedValue(new Error('The reader failed'))
    await expect(readPhoto(file)).rejects.toThrow('The reader failed')
    expect(close).toHaveBeenCalledOnce()
  })
})
