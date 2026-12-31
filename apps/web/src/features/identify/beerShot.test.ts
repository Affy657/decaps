import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startSimulation, stopSimulation } from '@/shared/simulation/simulation'
import { lookAtLight, shootBeer, shootLabel } from './beerShot'
import { isBlurry, lightProblemOf, sharpnessOf } from './photoProblem'
import { shrinkPhoto } from './shrinkPhoto'
import { PHOTO } from './testPhoto'

vi.mock('./photoProblem')
vi.mock('./shrinkPhoto')

const FRAMING = {
  beer: { left: 300, top: 200, width: 400, height: 1000 },
  around: { left: 50, top: 100, width: 900, height: 1200 },
}
const video = document.createElement('video')
const drawImage = vi.fn()
const closeUp = { rank: 5, close: vi.fn() }
const pictures = Array.from({ length: 5 }, (_, rank) => ({ rank, close: vi.fn() }))

async function shoot() {
  const shot = shootBeer(video, FRAMING, 'can')
  await vi.runAllTimersAsync()
  return shot
}

describe('a shot of a beer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    const waiting = [...pictures]
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(() => Promise.resolve(waiting.shift() ?? closeUp)),
    )
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
      getImageData: () => ({ width: 1, height: 1, data: [] }),
    } as never)
    vi.mocked(shrinkPhoto).mockResolvedValue(PHOTO)
    vi.mocked(lightProblemOf).mockReturnValue(null)
    vi.mocked(isBlurry).mockReturnValue(false)
    for (const detail of [4, 5, 9, 3, 6]) {
      vi.mocked(sharpnessOf).mockReturnValueOnce({ detail, drawing: 10 })
    }
  })

  afterEach(() => {
    stopSimulation()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.resetAllMocks()
  })

  it('keeps the sharpest of several pictures, whole', async () => {
    expect(await shoot()).toEqual({ photo: PHOTO, problem: null })
    expect(shrinkPhoto).toHaveBeenCalledExactlyOnceWith(pictures[2])
    expect(isBlurry).toHaveBeenCalledWith({ detail: 9, drawing: 10 })
    expect(createImageBitmap).toHaveBeenCalledTimes(5)
    expect(createImageBitmap).toHaveBeenCalledWith(video)
    expect(drawImage).toHaveBeenLastCalledWith(pictures[4], 300, 200, 400, 1000, 0, 0, 400, 1000)
    for (const { close } of pictures) expect(close).toHaveBeenCalled()
  })

  it('keeps only what is around the label, in full detail', async () => {
    vi.mocked(lightProblemOf).mockReturnValue('tinted')
    const shot = shootLabel(video, FRAMING)
    await vi.runAllTimersAsync()
    expect(await shot).toEqual({ photo: PHOTO, problem: null })
    expect(createImageBitmap).toHaveBeenLastCalledWith(pictures[2], 50, 100, 900, 1200)
    expect(shrinkPhoto).toHaveBeenCalledExactlyOnceWith(closeUp)
    expect(closeUp.close).toHaveBeenCalled()
  })

  it.each([
    ['blurry', 'blurry'],
    ['dark', null],
  ] as const)('plays the test case of a %s photo on a label', async (photoProblem, problem) => {
    startSimulation({ path: '/app/scan', photoProblem })
    const shot = shootLabel(video, FRAMING)
    await vi.runAllTimersAsync()
    expect((await shot).problem).toBe(problem)
  })

  it('lets go of every picture when the camera stops during the shot', async () => {
    vi.mocked(createImageBitmap)
      .mockResolvedValueOnce(pictures[0] as never)
      .mockResolvedValueOnce(pictures[1] as never)
      .mockRejectedValueOnce(new Error('The camera is lost.'))
    const reason = shootBeer(video, FRAMING, 'can').catch((error: unknown) => error)
    await vi.runAllTimersAsync()
    expect(await reason).toEqual(new Error('The camera is lost.'))
    expect(pictures[0]?.close).toHaveBeenCalled()
    expect(pictures[1]?.close).toHaveBeenCalled()
  })

  it('says that even the sharpest is blurry', async () => {
    vi.mocked(isBlurry).mockReturnValue(true)
    expect((await shoot()).problem).toBe('blurry')
  })

  it('speaks of the light before the blur, which often comes from it', async () => {
    vi.mocked(isBlurry).mockReturnValue(true)
    vi.mocked(lightProblemOf).mockReturnValue('dark')
    expect((await shoot()).problem).toBe('dark')
  })

  it('looks for the beer where it stands in the smaller scene', () => {
    lookAtLight(video, FRAMING, 'bottle')
    const [, beer, container] = vi.mocked(lightProblemOf).mock.lastCall ?? []
    expect(container).toBe('bottle')
    expect(beer?.left).toBeCloseTo(16.67)
    expect(beer?.top).toBeCloseTo(6.67)
    expect(beer?.height).toBeCloseTo(66.67)
  })

  it.each([
    ['dark', 'dark'],
    ['tinted', 'tinted'],
    ['blurry', null],
  ] as const)('plays the test case of a %s photo', async (photoProblem, light) => {
    startSimulation({ path: '/app/scan', photoProblem })
    expect(lookAtLight(video, FRAMING, 'can')).toBe(light)
    expect((await shoot()).problem).toBe(photoProblem)
  })
})
