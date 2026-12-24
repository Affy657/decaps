import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fittedSize, shrinkPhoto } from './shrinkPhoto'

const picture = { width: 4000, height: 3000, close: vi.fn() }
const drawImage = vi.fn()
const fillRect = vi.fn()

function encodeAs(...supported: readonly string[]) {
  HTMLCanvasElement.prototype.toBlob = function toBlob(callback, type = 'image/png') {
    callback(new Blob(['photo'], { type: supported.includes(type) ? type : 'image/png' }))
  }
}

describe('fittedSize', () => {
  it('shrinks the longest side and keeps the proportions', () => {
    expect(fittedSize({ width: 4000, height: 3000 })).toEqual({ width: 1600, height: 1200 })
    expect(fittedSize({ width: 1080, height: 1920 })).toEqual({ width: 900, height: 1600 })
  })

  it('leaves a small photo as it is', () => {
    expect(fittedSize({ width: 640, height: 480 })).toEqual({ width: 640, height: 480 })
  })
})

describe('shrinkPhoto', () => {
  beforeEach(() => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(picture))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
      fillRect,
    } as never)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('draws the photo again, smaller, as a WebP', async () => {
    encodeAs('image/webp', 'image/jpeg')
    const photo = await shrinkPhoto(new Blob())
    expect(photo.type).toBe('image/webp')
    expect(drawImage).toHaveBeenCalledWith(picture, 0, 0, 1600, 1200)
    expect(picture.close).toHaveBeenCalled()
    expect(fillRect).not.toHaveBeenCalled()
  })

  it('writes a JPEG where the browser cannot write a WebP', async () => {
    encodeAs('image/jpeg')
    expect((await shrinkPhoto(new Blob())).type).toBe('image/jpeg')
    expect(fillRect).toHaveBeenCalledWith(0, 0, 1600, 1200)
  })

  it('refuses what the browser cannot draw', async () => {
    HTMLCanvasElement.prototype.toBlob = (callback) => callback(null)
    await expect(shrinkPhoto(new Blob())).rejects.toThrow('photo')
  })
})
