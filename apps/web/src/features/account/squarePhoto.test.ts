import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { squarePhoto, UnreadablePhoto } from './squarePhoto'

const picture = { width: 4000, height: 3000, close: vi.fn() }
const drawImage = vi.fn()

function writeAs(photo: Blob | null) {
  HTMLCanvasElement.prototype.toBlob = (callback) => callback(photo)
}

describe('squarePhoto', () => {
  beforeEach(() => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(picture))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect: vi.fn(),
      drawImage,
    } as never)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('keeps the middle of the photo, as a small square', async () => {
    const photo = new Blob(['photo'], { type: 'image/jpeg' })
    writeAs(photo)
    expect(await squarePhoto(new Blob())).toBe(photo)
    expect(drawImage).toHaveBeenCalledWith(picture, 500, 0, 3000, 3000, 0, 0, 512, 512)
    expect(picture.close).toHaveBeenCalled()
  })

  it('refuses what the browser cannot open', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('unknown format')))
    await expect(squarePhoto(new Blob())).rejects.toThrow(UnreadablePhoto)
  })

  it('refuses what the browser cannot write', async () => {
    writeAs(null)
    await expect(squarePhoto(new Blob())).rejects.toThrow(UnreadablePhoto)
  })
})
