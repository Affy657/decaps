import type { LightProblem, PhotoProblem } from '@/shared/domain/photoProblem'
import { currentSimulation } from '@/shared/simulation/simulation'
import type { Box, Framing } from './framing'
import {
  isBlurry,
  lightProblemOf,
  sharpnessOf,
  type AimedContainer,
  type Pixels,
  type Sharpness,
} from './photoProblem'
import { shrinkPhoto } from './shrinkPhoto'

const SCENE_HEIGHT = 80
const PICTURE_COUNT = 5
const PAUSE_MS = 80

export type Shot = { readonly photo: Blob; readonly problem: PhotoProblem | null }
export type TakeShot = () => Promise<Shot>

type Drawable = HTMLVideoElement | ImageBitmap
type Picture = { readonly bitmap: ImageBitmap; readonly sharpness: Sharpness }

function pixelsOf(source: Drawable, area: Box, height: number): Pixels {
  const width = Math.max(1, Math.round((area.width * height) / area.height))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) throw new Error('The browser cannot read this picture.')
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, area.left, area.top, area.width, area.height, 0, 0, width, height)
  return context.getImageData(0, 0, width, height)
}

const simulatedProblem = () => currentSimulation()?.simulation.photoProblem

export function lookAtLight(
  source: Drawable,
  { beer, photo }: Framing,
  container: AimedContainer,
): LightProblem | null {
  const simulated = simulatedProblem()
  if (simulated !== undefined) return simulated === 'blurry' ? null : simulated
  const scale = SCENE_HEIGHT / photo.height
  const beerInScene = {
    left: (beer.left - photo.left) * scale,
    top: (beer.top - photo.top) * scale,
    width: beer.width * scale,
    height: beer.height * scale,
  }
  return lightProblemOf(pixelsOf(source, photo, SCENE_HEIGHT), beerInScene, container)
}

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS))

async function takeBurst(
  take: () => Promise<Picture>,
  left = PICTURE_COUNT,
): Promise<readonly Picture[]> {
  const picture = await take()
  if (left === 1) return [picture]
  await pause()
  return [picture, ...(await takeBurst(take, left - 1))]
}

const sharper = (one: Picture, other: Picture) =>
  other.sharpness.detail > one.sharpness.detail ? other : one

export async function shootBeer(
  video: HTMLVideoElement,
  framing: Framing,
  container: AimedContainer,
): Promise<Shot> {
  const { beer, photo: area } = framing
  const beerInPhoto = { ...beer, left: beer.left - area.left, top: beer.top - area.top }
  const light = lookAtLight(video, framing, container)
  const bitmaps: ImageBitmap[] = []
  const take = async () => {
    const bitmap = await createImageBitmap(video, area.left, area.top, area.width, area.height)
    bitmaps.push(bitmap)
    return { bitmap, sharpness: sharpnessOf(pixelsOf(bitmap, beerInPhoto, beer.height)) }
  }
  try {
    const { bitmap, sharpness } = (await takeBurst(take)).reduce(sharper)
    const photo = await shrinkPhoto(bitmap)
    const seen = light ?? (isBlurry(sharpness) ? 'blurry' : null)
    return { photo, problem: simulatedProblem() ?? seen }
  } finally {
    for (const bitmap of bitmaps) bitmap.close()
  }
}
