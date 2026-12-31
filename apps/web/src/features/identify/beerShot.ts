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
  { beer, around }: Framing,
  container: AimedContainer,
): LightProblem | null {
  const simulated = simulatedProblem()
  if (simulated !== undefined) return simulated === 'blurry' ? null : simulated
  const scale = SCENE_HEIGHT / around.height
  const beerInScene = {
    left: (beer.left - around.left) * scale,
    top: (beer.top - around.top) * scale,
    width: beer.width * scale,
    height: beer.height * scale,
  }
  return lightProblemOf(pixelsOf(source, around, SCENE_HEIGHT), beerInScene, container)
}

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS))

async function takeSharper(
  sharpest: Picture,
  take: () => Promise<Picture>,
  left: number,
): Promise<Picture> {
  if (left === 0) return sharpest
  await pause()
  const next = await take()
  const isSharper = next.sharpness.detail > sharpest.sharpness.detail
  const [kept, dropped] = isSharper ? [next, sharpest] : [sharpest, next]
  dropped.bitmap.close()
  return takeSharper(kept, take, left - 1)
}

async function takeSharpest(
  video: HTMLVideoElement,
  { beer }: Framing,
  keep: (bitmap: ImageBitmap) => Promise<Blob>,
): Promise<Shot> {
  const bitmaps: ImageBitmap[] = []
  const take = async () => {
    const bitmap = await createImageBitmap(video)
    bitmaps.push(bitmap)
    return { bitmap, sharpness: sharpnessOf(pixelsOf(bitmap, beer, beer.height)) }
  }
  try {
    const { bitmap, sharpness } = await takeSharper(await take(), take, PICTURE_COUNT - 1)
    const photo = await keep(bitmap)
    return { photo, problem: isBlurry(sharpness) ? 'blurry' : null }
  } finally {
    for (const bitmap of bitmaps) bitmap.close()
  }
}

export async function shootBeer(
  video: HTMLVideoElement,
  framing: Framing,
  container: AimedContainer,
): Promise<Shot> {
  const light = lookAtLight(video, framing, container)
  const { photo, problem } = await takeSharpest(video, framing, shrinkPhoto)
  return { photo, problem: simulatedProblem() ?? light ?? problem }
}

async function cropPhoto(bitmap: ImageBitmap, { left, top, width, height }: Box): Promise<Blob> {
  const area = await createImageBitmap(bitmap, left, top, width, height)
  try {
    return await shrinkPhoto(area)
  } finally {
    area.close()
  }
}

export async function shootLabel(video: HTMLVideoElement, framing: Framing): Promise<Shot> {
  const crop = (bitmap: ImageBitmap) => cropPhoto(bitmap, framing.around)
  const { photo, problem } = await takeSharpest(video, framing, crop)
  return { photo, problem: simulatedProblem() === 'blurry' ? 'blurry' : problem }
}
